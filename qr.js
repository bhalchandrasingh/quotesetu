/**
 * QuoteSetu — Pure JavaScript QR Code Generator (ISO/IEC 18004)
 * Supports Byte mode, Error Correction Level M, Versions 1..10 (up to 213 bytes).
 * Self-contained with zero external dependencies so UPI payment QR codes work offline.
 */
(function (global) {
  'use strict';

  // GF(256) log/exp tables with primitive polynomial 0x11d
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
  }

  function polyMul(p, q) {
    const out = new Uint8Array(p.length + q.length - 1);
    for (let i = 0; i < p.length; i++) {
      for (let j = 0; j < q.length; j++) {
        out[i + j] ^= gfMul(p[i], q[j]);
      }
    }
    return out;
  }

  function rsGeneratorPoly(degree) {
    let g = new Uint8Array([1]);
    for (let i = 0; i < degree; i++) {
      g = polyMul(g, new Uint8Array([1, EXP[i]]));
    }
    return g;
  }

  function rsCompute(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const buf = new Uint8Array(data.length + ecCount);
    buf.set(data);
    for (let i = 0; i < data.length; i++) {
      const factor = buf[i];
      if (factor !== 0) {
        for (let j = 0; j < gen.length; j++) {
          buf[i + j] ^= gfMul(gen[j], factor);
        }
      }
    }
    return buf.slice(data.length);
  }

  // Error Correction Level M specs for Versions 1..10
  // [version, dataCodewords, ecPerBlock, blocksG1, dataPerG1, blocksG2, dataPerG2, alignmentCenters]
  const VERSION_SPECS_M = [
    null,
    { size: 21, totalData: 16, ecPerBlock: 10, g1: [1, 16], g2: [0, 0], align: [] },
    { size: 25, totalData: 28, ecPerBlock: 16, g1: [1, 28], g2: [0, 0], align: [6, 18] },
    { size: 29, totalData: 44, ecPerBlock: 26, g1: [1, 44], g2: [0, 0], align: [6, 22] },
    { size: 33, totalData: 64, ecPerBlock: 18, g1: [2, 32], g2: [0, 0], align: [6, 26] },
    { size: 37, totalData: 86, ecPerBlock: 24, g1: [2, 43], g2: [0, 0], align: [6, 30] },
    { size: 41, totalData: 108, ecPerBlock: 16, g1: [4, 27], g2: [0, 0], align: [6, 34] },
    { size: 45, totalData: 124, ecPerBlock: 18, g1: [4, 31], g2: [0, 0], align: [6, 22, 38] },
    { size: 49, totalData: 154, ecPerBlock: 22, g1: [2, 38], g2: [2, 39], align: [6, 24, 42] },
    { size: 53, totalData: 182, ecPerBlock: 22, g1: [3, 36], g2: [2, 37], align: [6, 26, 46] },
    { size: 57, totalData: 216, ecPerBlock: 26, g1: [4, 43], g2: [1, 44], align: [6, 28, 50] }
  ];

  // BCH (15,5) format info for EC level M (00) and masks 0..7, XORed with 0x5412
  const FORMAT_INFO_M = [
    0x5412, 0x5125, 0x5e7c, 0x5b4b, 0x45f9, 0x40ce, 0x4f97, 0x4aa0
  ];

  // BCH (18,6) version info for versions 7..10
  const VERSION_INFO = {
    7: 0x07c94,
    8: 0x085bc,
    9: 0x09a99,
    10: 0x0a4d3
  };

  function encodeData(bytes) {
    // Choose smallest version (M) where byte mode fits: 4 (mode) + lenBits (8 for v1-9, 16 for v10) + 8*len
    let ver = -1;
    for (let v = 1; v <= 10; v++) {
      const lenBits = v <= 9 ? 8 : 16;
      const capBits = VERSION_SPECS_M[v].totalData * 8;
      if (4 + lenBits + bytes.length * 8 <= capBits) {
        ver = v;
        break;
      }
    }
    if (ver === -1) {
      throw new Error('UPI payload exceeds QR capacity (max ~213 bytes).');
    }
    const spec = VERSION_SPECS_M[ver];
    const bits = [];
    const pushBits = (val, count) => {
      for (let i = count - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };

    pushBits(0b0100, 4); // Byte mode indicator
    pushBits(bytes.length, ver <= 9 ? 8 : 16);
    for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

    const maxBits = spec.totalData * 8;
    const term = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < term; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const codewords = new Uint8Array(spec.totalData);
    for (let i = 0; i < bits.length / 8; i++) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i * 8 + j];
      codewords[i] = b;
    }
    const padBytes = [0xec, 0x11];
    let idx = bits.length / 8;
    let p = 0;
    while (idx < spec.totalData) {
      codewords[idx++] = padBytes[p & 1];
      p++;
    }

    // Split into RS blocks
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let i = 0; i < spec.g1[0]; i++) {
      const blk = codewords.slice(offset, offset + spec.g1[1]);
      offset += spec.g1[1];
      dataBlocks.push(blk);
      ecBlocks.push(rsCompute(blk, spec.ecPerBlock));
    }
    for (let i = 0; i < spec.g2[0]; i++) {
      const blk = codewords.slice(offset, offset + spec.g2[1]);
      offset += spec.g2[1];
      dataBlocks.push(blk);
      ecBlocks.push(rsCompute(blk, spec.ecPerBlock));
    }

    // Interleave data then EC codewords
    const finalBytes = [];
    const maxDataLen = Math.max(spec.g1[1], spec.g2[1]);
    for (let i = 0; i < maxDataLen; i++) {
      for (const blk of dataBlocks) if (i < blk.length) finalBytes.push(blk[i]);
    }
    for (let i = 0; i < spec.ecPerBlock; i++) {
      for (const blk of ecBlocks) finalBytes.push(blk[i]);
    }

    return { ver, spec, finalBytes };
  }

  function createMatrix(size) {
    return Array.from({ length: size }, () => new Int8Array(size).fill(-1));
  }

  function setFunction(mat, isFunc, r, c, val) {
    mat[r][c] = val ? 1 : 0;
    isFunc[r][c] = 1;
  }

  function placeFinder(mat, isFunc, r0, c0) {
    const size = mat.length;
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr;
        const c = c0 + dc;
        if (r < 0 || c < 0 || r >= size || c >= size) continue;
        const inBorder = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const dark = inBorder && (
          dr === 0 || dr === 6 || dc === 0 || dc === 6 ||
          (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
        );
        setFunction(mat, isFunc, r, c, dark ? 1 : 0);
      }
    }
  }

  function placeAlignment(mat, isFunc, cr, cc) {
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
        setFunction(mat, isFunc, cr + dr, cc + dc, dark ? 1 : 0);
      }
    }
  }

  function buildBaseMatrix(ver, spec) {
    const size = spec.size;
    const mat = createMatrix(size);
    const isFunc = createMatrix(size);
    for (let r = 0; r < size; r++) isFunc[r].fill(0);

    // Finder patterns + separators
    placeFinder(mat, isFunc, 0, 0);
    placeFinder(mat, isFunc, 0, size - 7);
    placeFinder(mat, isFunc, size - 7, 0);

    // Alignment patterns
    const centers = spec.align;
    for (let i = 0; i < centers.length; i++) {
      for (let j = 0; j < centers.length; j++) {
        const r = centers[i];
        const c = centers[j];
        const overlapsFinder =
          (i === 0 && j === 0) ||
          (i === 0 && j === centers.length - 1) ||
          (i === centers.length - 1 && j === 0);
        if (!overlapsFinder) placeAlignment(mat, isFunc, r, c);
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      if (!isFunc[6][i]) setFunction(mat, isFunc, 6, i, i % 2 === 0 ? 1 : 0);
      if (!isFunc[i][6]) setFunction(mat, isFunc, i, 6, i % 2 === 0 ? 1 : 0);
    }

    // Dark module
    setFunction(mat, isFunc, 4 * ver + 9, 8, 1);

    // Reserve format info cells
    for (let i = 0; i <= 8; i++) {
      if (!isFunc[8][i]) setFunction(mat, isFunc, 8, i, 0);
      if (!isFunc[i][8]) setFunction(mat, isFunc, i, 8, 0);
    }
    for (let i = 0; i < 8; i++) {
      setFunction(mat, isFunc, 8, size - 1 - i, 0);
      if (i < 7) setFunction(mat, isFunc, size - 1 - i, 8, 0);
    }

    // Reserve version info cells (ver >= 7)
    if (ver >= 7) {
      const vBits = VERSION_INFO[ver];
      for (let i = 0; i < 18; i++) {
        const bit = (vBits >>> i) & 1;
        const a = Math.floor(i / 3);
        const b = i % 3;
        setFunction(mat, isFunc, size - 11 + b, a, bit);
        setFunction(mat, isFunc, a, size - 11 + b, bit);
      }
    }

    return { mat, isFunc };
  }

  function applyFormatInfo(mat, mask) {
    const size = mat.length;
    const info = FORMAT_INFO_M[mask];
    // Bit 14 (MSB) placed first at (8,0) per ISO/IEC 18004
    const getBit = (idx) => (info >>> idx) & 1;

    // Around top-left finder
    const tlCoords = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
    ];
    for (let i = 0; i < 15; i++) {
      const [r, c] = tlCoords[i];
      mat[r][c] = getBit(14 - i);
    }

    // Bottom-left vertical (bits 14..8) and top-right horizontal (bits 7..0)
    for (let i = 0; i < 7; i++) mat[size - 1 - i][8] = getBit(14 - i);
    for (let i = 0; i < 8; i++) mat[8][size - 8 + i] = getBit(7 - i);
  }

  function maskCondition(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function placeDataAndMask(baseMat, isFunc, finalBytes, mask) {
    const size = baseMat.length;
    const mat = baseMat.map((row) => new Int8Array(row));
    let bitIdx = 0;
    const totalBits = finalBytes.length * 8;
    let upward = true;

    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col = 5; // skip vertical timing column
      for (let i = 0; i < size; i++) {
        const r = upward ? size - 1 - i : i;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (isFunc[r][c]) continue;
          let bit = 0;
          if (bitIdx < totalBits) {
            bit = (finalBytes[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
            bitIdx++;
          }
          if (maskCondition(mask, r, c)) bit ^= 1;
          mat[r][c] = bit;
        }
      }
      upward = !upward;
    }
    applyFormatInfo(mat, mask);
    return mat;
  }

  function penaltyScore(mat) {
    const size = mat.length;
    let score = 0;

    // Rule 1: runs of 5+ same color
    for (let r = 0; r < size; r++) {
      let run = 1;
      for (let c = 1; c < size; c++) {
        if (mat[r][c] === mat[r][c - 1]) {
          run++;
        } else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (let c = 0; c < size; c++) {
      let run = 1;
      for (let r = 1; r < size; r++) {
        if (mat[r][c] === mat[r - 1][c]) {
          run++;
        } else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }

    // Rule 2: 2x2 blocks
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = mat[r][c];
        if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) {
          score += 3;
        }
      }
    }

    // Rule 3: finder-like pattern
    const pat1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
    const pat2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c <= size - 11; c++) {
        let m1 = true, m2 = true;
        for (let k = 0; k < 11; k++) {
          if (mat[r][c + k] !== pat1[k]) m1 = false;
          if (mat[r][c + k] !== pat2[k]) m2 = false;
        }
        if (m1 || m2) score += 40;
      }
    }
    for (let c = 0; c < size; c++) {
      for (let r = 0; r <= size - 11; r++) {
        let m1 = true, m2 = true;
        for (let k = 0; k < 11; k++) {
          if (mat[r + k][c] !== pat1[k]) m1 = false;
          if (mat[r + k][c] !== pat2[k]) m2 = false;
        }
        if (m1 || m2) score += 40;
      }
    }

    // Rule 4: dark ratio deviation
    let dark = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) if (mat[r][c]) dark++;
    }
    const pct = (dark * 100) / (size * size);
    const prev5 = Math.floor(pct / 5) * 5;
    const next5 = Math.ceil(pct / 5) * 5;
    score += Math.min(Math.abs(prev5 - 50) / 5, Math.abs(next5 - 50) / 5) * 10;

    return score;
  }

  function generateMatrix(text) {
    const encoder = new TextEncoder();
    const bytes = encoder.encode(String(text));
    const { ver, spec, finalBytes } = encodeData(bytes);
    const { mat: baseMat, isFunc } = buildBaseMatrix(ver, spec);

    let bestMat = null;
    let bestScore = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const candidate = placeDataAndMask(baseMat, isFunc, finalBytes, mask);
      const s = penaltyScore(candidate);
      if (s < bestScore) {
        bestScore = s;
        bestMat = candidate;
      }
    }
    return bestMat;
  }

  /**
   * Renders a crisp inline SVG QR code string (uses quiet zone of 4 modules).
   */
  function toSvgString(text, options) {
    const opts = Object.assign({ size: 132, fg: '#111827', bg: '#ffffff', quiet: 3 }, options);
    const mat = generateMatrix(text);
    const dim = mat.length + opts.quiet * 2;
    const parts = [];
    for (let r = 0; r < mat.length; r++) {
      for (let c = 0; c < mat.length; c++) {
        if (mat[r][c]) {
          parts.push(`M${c + opts.quiet},${r + opts.quiet}h1v1h-1z`);
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="${opts.size}" height="${opts.size}" role="img" aria-label="UPI payment QR code" shape-rendering="crispEdges"><rect width="${dim}" height="${dim}" fill="${opts.bg}"/><path d="${parts.join('')}" fill="${opts.fg}"/></svg>`;
  }

  global.QuoteSetuQR = { generateMatrix, toSvgString };
})(typeof window !== 'undefined' ? window : globalThis);
