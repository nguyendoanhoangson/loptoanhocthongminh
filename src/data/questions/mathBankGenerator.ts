import { RawQ } from './helper';

const EXPLORER_NAMES = [
  'An', 'Bình', 'Chi', 'Dũng', 'Hà', 'Huy', 'Khánh', 'Lan', 'Minh', 'Ngọc',
  'Phúc', 'Quân', 'Thảo', 'Trang', 'Tuấn', 'Vy', 'Yến', 'Nam', 'Linh', 'Hải'
];

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function fmtFrac(num: number, den: number): string {
  if (den === 0) return '0';
  const sign = (num < 0) !== (den < 0) ? -1 : 1;
  const n = Math.abs(num);
  const d = Math.abs(den);
  const g = gcd(n, d);
  const sn = (n / g) * sign;
  const sd = d / g;
  if (sd === 1) return String(sn);
  return `${sn}/${sd}`;
}

function makeQ(
  q: string,
  correct: string,
  candidates: string[],
  e: string,
  seed: number
): RawQ {
  const unique: string[] = [correct];
  const seen = new Set<string>([correct.trim().toLowerCase()]);

  for (const cand of candidates) {
    const norm = cand.trim().toLowerCase();
    if (cand.trim() && !seen.has(norm)) {
      seen.add(norm);
      unique.push(cand);
      if (unique.length === 4) break;
    }
  }

  let pad = 1;
  while (unique.length < 4) {
    const numeric = Number(correct.replace(/[^0-9.-]/g, ''));
    const fallback = Number.isFinite(numeric) && /^-?\d+$/.test(correct.trim())
      ? String(numeric + pad * (pad % 2 === 0 ? 1 : -1) + 2)
      : `${correct} (${pad})`;
    const norm = fallback.trim().toLowerCase();
    if (!seen.has(norm)) {
      seen.add(norm);
      unique.push(fallback);
    }
    pad++;
  }

  const rot = Math.abs(seed) % 4;
  const rotated: [string, string, string, string] = [
    unique[(4 - rot) % 4],
    unique[(5 - rot) % 4],
    unique[(6 - rot) % 4],
    unique[(7 - rot) % 4]
  ];
  const cIdx = rotated.indexOf(correct);

  return {
    q,
    o: rotated,
    c: cIdx >= 0 ? cIdx : 0,
    e
  };
}

function numDistractors(val: number, unit = ''): string[] {
  const u = unit ? ` ${unit}` : '';
  return [
    `${val + 1}${u}`,
    `${val - 1}${u}`,
    `${val + 2}${u}`,
    `${val - 2}${u}`,
    `${val + 4}${u}`,
    `${val * 2}${u}`,
    `${-val}${u}`,
    `${val + 10}${u}`
  ];
}

// WORLD 1: Đảo Số Nguyên & Phép Tính (100 questions)
export function generateWorld1Math(): RawQ[] {
  const list: RawQ[] = [];
  // 0..29: Màn 1-3 Nhận biết (30 câu)
  for (let i = 0; i < 30; i++) {
    const mode = i % 3;
    if (mode === 0) {
      const a = -(5 + i * 2);
      const b = 12 + i * 3;
      const ans = a + b;
      list.push(
        makeQ(
          `Câu số học #${i + 1}: Kết quả của phép cộng (${a}) + ${b} bằng bao nhiêu?`,
          String(ans),
          [String(-ans), String(Math.abs(a) + b), String(ans + 2), String(ans - 3)],
          `Cộng hai số nguyên khác dấu: (${a}) + ${b} = ${b} - ${Math.abs(a)} = ${ans}.`,
          i
        )
      );
    } else if (mode === 1) {
      const base = (i % 5) + 2;
      const exp = (i % 4) + 2;
      const ans = Math.pow(base, exp);
      list.push(
        makeQ(
          `Giá trị của lũy thừa ${base}^${exp} (với cơ số ${base}, số mũ ${exp}) bằng bao nhiêu?`,
          String(ans),
          [String(base * exp), String(ans + base), String(ans - base), String(Math.pow(base, exp + 1))],
          `${base}^${exp} là tích của ${exp} thừa số ${base} nhân với nhau, kết quả bằng ${ans}.`,
          i
        )
      );
    } else {
      const x = 14 + i * 3;
      const ans = x;
      list.push(
        makeQ(
          `Số đối của số nguyên -${x} là số nào sau đây?`,
          String(ans),
          [String(-ans), String(ans + 1), String(-ans - 1), '0'],
          `Hai số đối nhau có tổng bằng 0 nên số đối của -${x} là ${ans}.`,
          i
        )
      );
    }
  }

  // 30..59: Màn 4-6 Thông hiểu (30 câu)
  for (let i = 0; i < 30; i++) {
    const mode = i % 3;
    if (mode === 0) {
      const a = 4;
      const b = 25;
      const k = 11 + i * 2;
      const ans = 100 * k;
      list.push(
        makeQ(
          `Tính hợp lý giá trị biểu thức: ${a} × ${k} × ${b} bằng bao nhiêu?`,
          ans.toLocaleString('vi-VN'),
          [
            (ans + 100).toLocaleString('vi-VN'),
            (ans - 100).toLocaleString('vi-VN'),
            (k * 10).toLocaleString('vi-VN'),
            (ans + k).toLocaleString('vi-VN')
          ],
          `Nhóm (${a} × ${b}) × ${k} = 100 × ${k} = ${ans.toLocaleString('vi-VN')}.`,
          i
        )
      );
    } else if (mode === 1) {
      const a = -(8 + i);
      const b = -(5 + (i % 7));
      const c = 10 + i * 2;
      const ans = a * b + c;
      list.push(
        makeQ(
          `Thực hiện đúng thứ tự phép tính cho biểu thức (${a}) × (${b}) + ${c}:`,
          String(ans),
          [String(-(Math.abs(a * b)) + c), String(ans + 10), String(ans - 6), String(a + b + c)],
          `Tích hai số âm là số dương: (${a}) × (${b}) = ${a * b}. Cộng thêm ${c} được ${ans}.`,
          i
        )
      );
    } else {
      const k = Math.floor(i / 3);
      const n = 2 + k;
      const p1 = 2 + (k % 4);
      const p2 = p1 + 2 + (k % 2);
      const ans = Math.pow(n, p2 - p1);
      list.push(
        makeQ(
          `Rút gọn phép chia hai lũy thừa cùng cơ số ${n}^${p2} : ${n}^${p1} ta được kết quả là:`,
          String(ans),
          [String(n * (p2 - p1)), String(ans + n), String(Math.pow(n, p2 - p1 + 1)), String(Math.max(1, ans - n))],
          `Khi chia hai lũy thừa cùng cơ số ta giữ nguyên cơ số và trừ số mũ: ${n}^(${p2}-${p1}) = ${n}^${p2 - p1} = ${ans}.`,
          i
        )
      );
    }
  }

  // 60..89: Màn 7-9 Vận dụng (30 câu)
  for (let i = 0; i < 30; i++) {
    const mode = i % 3;
    const name = EXPLORER_NAMES[i % EXPLORER_NAMES.length];
    if (mode === 0) {
      const morning = -(3 + (i % 8));
      const afternoon = 6 + (i % 14);
      const ans = afternoon - morning;
      list.push(
        makeQ(
          `Nhiệt độ buổi sáng tại đỉnh núi là ${morning}°C, đến trưa nhiệt độ tăng lên ${afternoon}°C. Hỏi nhiệt độ đã tăng thêm bao nhiêu độ C?`,
          `${ans}°C`,
          [`${afternoon + morning}°C`, `${ans + 2}°C`, `${Math.abs(morning)}°C`, `${ans - 2}°C`],
          `Độ tăng nhiệt độ = ${afternoon} - (${morning}) = ${afternoon} + ${Math.abs(morning)} = ${ans}°C.`,
          i
        )
      );
    } else if (mode === 1) {
      const floorStart = -(2 + (i % 3));
      const up = 5 + (i % 9);
      const down = 2 + (i % 4);
      const ans = floorStart + up - down;
      list.push(
        makeQ(
          `Bạn ${name} đang ở tầng hầm ${floorStart}, đi thang máy lên ${up} tầng rồi lại đi xuống ${down} tầng. Hiện tại ${name} đang ở tầng mấy?`,
          `Tầng ${ans}`,
          [`Tầng ${ans + 2}`, `Tầng ${ans - 1}`, `Tầng ${Math.abs(floorStart) + up}`, `Tầng ${ans + 3}`],
          `Vị trí tầng = ${floorStart} + ${up} - ${down} = ${ans}.`,
          i
        )
      );
    } else {
      const depth = -(12 + i * 2);
      const rise = 5 + (i % 7);
      const ans = depth + rise;
      list.push(
        makeQ(
          `Một tàu ngầm thám hiểm đang ở độ sâu ${Math.abs(depth)} m dưới mực nước biển (biểu diễn là ${depth} m), sau đó nổi lên thêm ${rise} m. Độ cao mới của tàu ngầm là:`,
          `${ans} m`,
          [`${depth - rise} m`, `${Math.abs(ans)} m`, `${ans + 4} m`, `${ans - 3} m`],
          `Độ cao mới = ${depth} + ${rise} = ${ans} m (tức ở độ sâu ${Math.abs(ans)} m dưới mực nước biển).`,
          i
        )
      );
    }
  }

  // 90..99: Màn 10 Vận dụng cao (10 câu)
  for (let i = 0; i < 10; i++) {
    const a = 2 + (i % 3);
    const b = 10 + i * 2;
    const c = -(4 + i);
    const ans = Math.pow(a, 3) * b + c * 2;
    list.push(
      makeQ(
        `Thử thách tổng hợp số nguyên #${i + 1}: Tính giá trị biểu thức A = ${a}³ × ${b} + 2 × (${c}).`,
        String(ans),
        numDistractors(ans).slice(0, 3),
        `Ta có ${a}³ = ${Math.pow(a, 3)}. Khi đó ${Math.pow(a, 3)} × ${b} = ${Math.pow(a, 3) * b}, cộng với 2 × (${c}) = ${c * 2}, thu được ${ans}.`,
        i
      )
    );
  }
  return list;
}

// WORLD 2: Thành Phố Phân Số & Số Hữu Tỉ (100 questions)
export function generateWorld2Math(): RawQ[] {
  const list: RawQ[] = [];
  // 0..29 Nhận biết
  for (let i = 0; i < 30; i++) {
    const mode = i % 3;
    if (mode === 0) {
      const num = (i % 5) + 2;
      const den = num + 3 + (i % 4);
      const factor = 2 + (i % 6);
      const ans = fmtFrac(num, den);
      list.push(
        makeQ(
          `Rút gọn phân số ${num * factor}/${den * factor} về phân số tối giản ta được:`,
          ans,
          [
            fmtFrac(num + 1, den + 1),
            fmtFrac(num, den + 2),
            fmtFrac(den, num),
            `${num * 2}/${den * 2}`
          ],
          `Chia cả tử và mẫu cho ước chung lớn nhất để được phân số tối giản ${ans}.`,
          i
        )
      );
    } else if (mode === 1) {
      const n = (i % 7) + 2;
      const d = n + 3 + (i % 5);
      const sign = i % 2 === 0 ? -1 : 1;
      const num = sign * n;
      const ans = fmtFrac(d, num);
      list.push(
        makeQ(
          `Số nghịch đảo của phân số ${fmtFrac(num, d)} là phân số nào?`,
          ans,
          [fmtFrac(-num, d), fmtFrac(num, d), fmtFrac(-d, num), fmtFrac(d + 1, num)],
          `Tích của hai số nghịch đảo bằng 1, nên nghịch đảo của ${fmtFrac(num, d)} là ${ans}.`,
          i
        )
      );
    } else {
      const k = Math.floor(i / 3);
      const whole = 1 + k;
      const n = 1 + (k % 3);
      const d = n + 2 + (k % 4);
      const ans = fmtFrac(whole * d + n, d);
      list.push(
        makeQ(
          `Đổi hỗn số ${whole} ${fmtFrac(n, d)} (với phần nguyên ${whole} và phân số ${fmtFrac(n, d)}) thành phân số:`,
          ans,
          [
            fmtFrac(whole + n, d),
            fmtFrac(whole * n + d, d),
            fmtFrac(whole * d + n + 1, d),
            fmtFrac(whole * d - n, d)
          ],
          `Quy tắc đổi hỗn số: lấy phần nguyên nhân mẫu rồi cộng tử = (${whole} × ${d} + ${n})/${d} = ${ans}.`,
          i
        )
      );
    }
  }

  // 30..59 Thông hiểu
  for (let i = 0; i < 30; i++) {
    const mode = i % 3;
    if (mode === 0) {
      const a = 1 + (i % 5);
      const b = 3 + (i % 4);
      const c = 1 + ((i + 2) % 4);
      const d = 2 + ((i + 1) % 5);
      const ans = fmtFrac(a * d + c * b, b * d);
      list.push(
        makeQ(
          `Tính tổng hai phân số: ${fmtFrac(a, b)} + ${fmtFrac(c, d)} (kết quả tối giản) bằng:`,
          ans,
          [
            fmtFrac(a + c, b + d),
            fmtFrac(a * d - c * b, b * d),
            fmtFrac(a * c, b * d),
            fmtFrac(a * d + c * b + 1, b * d)
          ],
          `Quy đồng mẫu chung rồi cộng tử: ${fmtFrac(a, b)} + ${fmtFrac(c, d)} = ${ans}.`,
          i
        )
      );
    } else if (mode === 1) {
      const a = 2 + (i % 5);
      const b = 3 + (i % 6);
      const c = 1 + (i % 4);
      const d = 5 + (i % 4);
      const ans = fmtFrac(a * c, b * d);
      list.push(
        makeQ(
          `Kết quả của phép nhân phân số ${fmtFrac(a, b)} × ${fmtFrac(c, d)} ở dạng tối giản là:`,
          ans,
          [
            fmtFrac(a * d, b * c),
            fmtFrac(a + c, b + d),
            fmtFrac(a * c + 1, b * d),
            fmtFrac(b * d, a * c)
          ],
          `Nhân tử với tử, mẫu với mẫu rồi rút gọn: (${a} × ${c}) / (${b} × ${d}) = ${ans}.`,
          i
        )
      );
    } else {
      const a = 3 + (i % 5);
      const b = 4 + (i % 4);
      const c = 1 + (i % 3);
      const d = 2 + (i % 5);
      const ans = fmtFrac(a * d, b * c);
      list.push(
        makeQ(
          `Thực hiện phép chia phân số ${fmtFrac(a, b)} : ${fmtFrac(c, d)} thu được phân số tối giản:`,
          ans,
          [
            fmtFrac(a * c, b * d),
            fmtFrac(b * c, a * d),
            fmtFrac(a + d, b + c),
            fmtFrac(a * d + 1, b * c)
          ],
          `Chia phân số là nhân với phân số nghịch đảo: ${fmtFrac(a, b)} × ${fmtFrac(d, c)} = ${ans}.`,
          i
        )
      );
    }
  }

  // 60..89 Vận dụng
  for (let i = 0; i < 30; i++) {
    const name = EXPLORER_NAMES[i % EXPLORER_NAMES.length];
    const mode = i % 3;
    if (mode === 0) {
      const den = 4 + (i % 4);
      const num = 2 + (i % (den - 1));
      const mult = 6 + i;
      const total = den * mult;
      const ans = num * mult;
      list.push(
        makeQ(
          `Bạn ${name} có ${total} viên bi, đã cho bạn thân ${num}/${den} tổng số bi đó. Hỏi ${name} đã cho đi bao nhiêu viên bi?`,
          `${ans} viên`,
          numDistractors(ans, 'viên').slice(0, 3),
          `Số bi đã cho = ${total} × (${num}/${den}) = ${ans} viên.`,
          i
        )
      );
    } else if (mode === 1) {
      const den = 3 + (i % 5);
      const num = 2;
      const part = 10 + i * 2;
      const ans = (part / num) * den;
      list.push(
        makeQ(
          `Biết ${num}/${den} quãng đường từ nhà ${name} tới trường dài ${part} km (tính theo tuyến đường tuần). Hỏi cả quãng đường dài bao nhiêu km?`,
          `${ans} km`,
          numDistractors(ans, 'km').slice(0, 3),
          `Cả quãng đường = ${part} : (${num}/${den}) = ${part} × ${den} / ${num} = ${ans} km.`,
          i
        )
      );
    } else {
      const d = 5 + (i % 4);
      const a = 2 + (i % 3);
      const b = d - a;
      const k = 4 + i;
      const ans = fmtFrac(k, 1);
      list.push(
        makeQ(
          `Tính nhanh giá trị biểu thức: (${a}/${d}) × ${k} + (${b}/${d}) × ${k} bằng bao nhiêu?`,
          ans,
          [String(Number(ans) + 2), String(Number(ans) - 1), String(Number(ans) * 2), String(Number(ans) + d)],
          `Đặt ${k} làm thừa số chung: ${k} × (${a}/${d} + ${b}/${d}) = ${k} × 1 = ${ans}.`,
          i
        )
      );
    }
  }

  // 90..99 Màn 10 Vận dụng cao
  for (let i = 0; i < 10; i++) {
    const den1 = 3 + (i % 3);
    const den2 = 4 + (i % 2);
    const total = den1 * den2 * (2 + i);
    const left = total - total / den1 - total / den2;
    list.push(
      makeQ(
        `Một khu vườn rộng ${total} m². Người ta trồng hoa hết 1/${den1} diện tích, trồng rau hết 1/${den2} diện tích, phần còn lại làm lối đi. Diện tích lối đi là:`,
        `${left} m²`,
        numDistractors(left, 'm²').slice(0, 3),
        `Diện tích hoa = ${total / den1} m², rau = ${total / den2} m². Lối đi = ${total} - ${total / den1} - ${total / den2} = ${left} m².`,
        i
      )
    );
  }
  return list;
}

// WORLD 3: Vương Quốc Tỉ Lệ & Phần Trăm (100 questions)
export function generateWorld3Math(): RawQ[] {
  const list: RawQ[] = [];
  // 0..29 Nhận biết
  for (let i = 0; i < 30; i++) {
    const mode = i % 3;
    if (mode === 0) {
      const pct = [10, 20, 25, 30, 40, 50, 75][i % 7];
      const base = 40 + i * 20;
      const ans = (base * pct) / 100;
      list.push(
        makeQ(
          `Tính ${pct}% của số ${base} ta được kết quả là:`,
          String(ans),
          numDistractors(ans).slice(0, 3),
          `${pct}% của ${base} = ${base} × (${pct}/100) = ${ans}.`,
          i
        )
      );
    } else if (mode === 1) {
      const pairs: [number, number][] = [
        [1, 2], [1, 4], [3, 4], [2, 5], [3, 5],
        [7, 10], [9, 20], [11, 25], [17, 50], [13, 20]
      ];
      const [num, den] = pairs[Math.floor(i / 3) % pairs.length];
      const pct = Math.round((num / den) * 100);
      list.push(
        makeQ(
          `Viết phân số ${num}/${den} dưới dạng tỉ số phần trăm:`,
          `${pct}%`,
          [`${pct + 10}%`, `${Math.max(5, pct - 5)}%`, `${num * 10}%`, `${pct + 15}%`],
          `Ta lấy (${num} : ${den}) × 100% = ${pct}%.`,
          i
        )
      );
    } else {
      const a = 2 + (i % 5);
      const b = 3 + (i % 7);
      const k = 2 + (i % 6);
      const c = a * k;
      const ans = b * k;
      list.push(
        makeQ(
          `Tìm số x thỏa mãn tỉ lệ thức ${a} / ${b} = ${c} / x:`,
          String(ans),
          numDistractors(ans).slice(0, 3),
          `Từ ${a}/${b} = ${c}/x ⇒ x = (${b} × ${c}) / ${a} = ${ans}.`,
          i
        )
      );
    }
  }

  // 30..59 Thông hiểu
  for (let i = 0; i < 30; i++) {
    const mode = i % 3;
    if (mode === 0) {
      const k = Math.floor(i / 3);
      const unitPrice = 5 + k;
      const q1 = 3 + (k % 4);
      const q2 = q1 + 2 + (k % 3);
      const total1 = unitPrice * q1 * 1000;
      const ans = unitPrice * q2 * 1000;
      list.push(
        makeQ(
          `Mua ${q1} quyển vở cùng loại hết ${total1.toLocaleString('vi-VN')} đồng. Hỏi mua ${q2} quyển vở như vậy hết bao nhiêu tiền?`,
          `${ans.toLocaleString('vi-VN')} đồng`,
          [
            `${(ans + 5000).toLocaleString('vi-VN')} đồng`,
            `${(ans - 5000).toLocaleString('vi-VN')} đồng`,
            `${(ans + 10000).toLocaleString('vi-VN')} đồng`
          ],
          `Giá 1 quyển = ${(unitPrice * 1000).toLocaleString('vi-VN')} đồng. Giá ${q2} quyển = ${ans.toLocaleString('vi-VN')} đồng.`,
          i
        )
      );
    } else if (mode === 1) {
      const w1 = 4 + (i % 5);
      const d1 = 6 + (i % 6);
      const w2 = w1 * 2;
      const ans = d1 / 2;
      list.push(
        makeQ(
          `Một đội ${w1} người hoàn thành xong công việc trong ${d1} ngày. Nếu tăng lên ${w2} người (cùng năng suất) thì xong trong mấy ngày?`,
          `${ans} ngày`,
          [`${d1 * 2} ngày`, `${ans + 2} ngày`, `${ans + 1} ngày`, `${Math.max(1, ans - 1)} ngày`],
          `Số người và số ngày tỉ lệ nghịch: tăng gấp đôi số người thì thời gian giảm một nửa = ${d1} : 2 = ${ans} ngày.`,
          i
        )
      );
    } else {
      const r1 = 2 + (i % 3);
      const r2 = 3 + (i % 4);
      const part = 5 + i;
      const sum = (r1 + r2) * part;
      const ans = r2 * part;
      list.push(
        makeQ(
          `Hai số có tổng bằng ${sum} và tỉ số của chúng là ${r1} : ${r2}. Giá trị của số lớn hơn là:`,
          String(ans),
          numDistractors(ans).slice(0, 3),
          `Tổng số phần bằng nhau là ${r1} + ${r2} = ${r1 + r2}. Một phần = ${part}, nên số lớn = ${r2} × ${part} = ${ans}.`,
          i
        )
      );
    }
  }

  // 60..89 Vận dụng
  for (let i = 0; i < 30; i++) {
    const mode = i % 2;
    const name = EXPLORER_NAMES[i % EXPLORER_NAMES.length];
    if (mode === 0) {
      const orig = (20 + i) * 10000;
      const disc = [10, 15, 20, 25, 30][i % 5];
      const ans = orig - (orig * disc) / 100;
      list.push(
        makeQ(
          `Cửa hàng giảm giá ${disc}% cho một bộ đồ dùng học tập của bạn ${name} có giá niêm yết ${orig.toLocaleString('vi-VN')} đồng. Giá phải trả sau giảm là:`,
          `${ans.toLocaleString('vi-VN')} đồng`,
          [
            `${((orig * disc) / 100).toLocaleString('vi-VN')} đồng`,
            `${(ans + 10000).toLocaleString('vi-VN')} đồng`,
            `${(ans - 10000).toLocaleString('vi-VN')} đồng`
          ],
          `Tiền được giảm = ${orig.toLocaleString('vi-VN')} × ${disc}% = ${((orig * disc) / 100).toLocaleString('vi-VN')} đồng. Giá sau giảm = ${ans.toLocaleString('vi-VN')} đồng.`,
          i
        )
      );
    } else {
      const deposit = (50 + i * 5) * 10000;
      const rate = 6 + (i % 4);
      const ans = (deposit * rate) / 100;
      list.push(
        makeQ(
          `Gia đình bạn ${name} gửi tiết kiệm ${deposit.toLocaleString('vi-VN')} đồng với lãi suất ${rate}%/năm. Tiền lãi nhận được sau đúng 1 năm là:`,
          `${ans.toLocaleString('vi-VN')} đồng`,
          [
            `${(ans + 15000).toLocaleString('vi-VN')} đồng`,
            `${(ans - 10000).toLocaleString('vi-VN')} đồng`,
            `${(deposit + ans).toLocaleString('vi-VN')} đồng`
          ],
          `Tiền lãi 1 năm = ${deposit.toLocaleString('vi-VN')} × ${rate}% = ${ans.toLocaleString('vi-VN')} đồng.`,
          i
        )
      );
    }
  }

  // 90..99 Màn 10 Vận dụng cao
  for (let i = 0; i < 10; i++) {
    const r1 = 2;
    const r2 = 3;
    const r3 = 5;
    const k = 10000 * (i + 2);
    const total = (r1 + r2 + r3) * k;
    const ans = r3 * k;
    list.push(
      makeQ(
        `Ba lớp 7A, 7B, 7C quyên góp tổng cộng ${total.toLocaleString('vi-VN')} đồng theo tỉ lệ ${r1} : ${r2} : ${r3}. Lớp 7C quyên góp được bao nhiêu tiền?`,
        `${ans.toLocaleString('vi-VN')} đồng`,
        [
          `${(r2 * k).toLocaleString('vi-VN')} đồng`,
          `${(r1 * k).toLocaleString('vi-VN')} đồng`,
          `${(ans + 20000).toLocaleString('vi-VN')} đồng`
        ],
        `Tổng số phần = ${r1 + r2 + r3} phần. Giá trị 1 phần = ${k.toLocaleString('vi-VN')} đồng. Lớp 7C đóng góp 5 × ${k.toLocaleString('vi-VN')} = ${ans.toLocaleString('vi-VN')} đồng.`,
        i
      )
    );
  }
  return list;
}

// WORLD 4: Thung Lũng Biểu Thức & Tìm x (100 questions)
export function generateWorld4Math(): RawQ[] {
  const list: RawQ[] = [];
  // 0..29 Nhận biết
  for (let i = 0; i < 30; i++) {
    const mode = i % 3;
    if (mode === 0) {
      const a = 2 + (i % 6);
      const b = 3 + (i % 7);
      const x = 1 + (i % 8);
      const ans = a * x + b;
      list.push(
        makeQ(
          `Tính giá trị của biểu thức P = ${a}x + ${b} tại x = ${x} (lần luyện #${i + 1}):`,
          String(ans),
          numDistractors(ans).slice(0, 3),
          `Thay x = ${x} vào biểu thức: P = ${a} × ${x} + ${b} = ${ans}.`,
          i
        )
      );
    } else if (mode === 1) {
      const coef = 3 + (i % 9);
      const deg = 2 + (i % 5);
      list.push(
        makeQ(
          `Đơn thức ${coef}x^${deg} có bậc là bao nhiêu?`,
          String(deg),
          [String(coef), String(deg + 1), String(deg - 1), String(coef + deg)],
          `Bậc của đơn thức một biến ${coef}x^${deg} là số mũ của biến x, bằng ${deg}.`,
          i
        )
      );
    } else {
      const a = 3 + (i % 5);
      const b = 2 + (i % 6);
      const ans = a + b;
      list.push(
        makeQ(
          `Thu gọn tổng hai đơn thức đồng dạng ${a}x² + ${b}x² ta được:`,
          `${ans}x²`,
          [`${a * b}x²`, `${ans}x⁴`, `${a - b}x²`, `${ans + 1}x²`],
          `Cộng hai hệ số và giữ nguyên phần biến: (${a} + ${b})x² = ${ans}x².`,
          i
        )
      );
    }
  }

  // 30..59 Thông hiểu
  for (let i = 0; i < 30; i++) {
    const mode = i % 3;
    if (mode === 0) {
      const a = 2 + (i % 5);
      const x = 3 + i;
      const b = 5 + (i % 9);
      const c = a * x + b;
      list.push(
        makeQ(
          `Tìm số x thỏa mãn phương trình: ${a}x + ${b} = ${c}.`,
          `x = ${x}`,
          [`x = ${x + 1}`, `x = ${x - 1}`, `x = ${x + 2}`, `x = ${c - b}`],
          `${a}x = ${c} - ${b} = ${c - b} ⇒ x = ${c - b} / ${a} = ${x}.`,
          i
        )
      );
    } else if (mode === 1) {
      const a = 3 + (i % 4);
      const x = 4 + i;
      const b = 2 + (i % 7);
      const c = a * x - b;
      list.push(
        makeQ(
          `Giải phương trình tìm x: ${a}x - ${b} = ${c}.`,
          `x = ${x}`,
          [`x = ${x + 2}`, `x = ${x - 2}`, `x = ${x + 1}`, `x = ${c + b}`],
          `${a}x = ${c} + ${b} = ${c + b} ⇒ x = ${x}.`,
          i
        )
      );
    } else {
      const a = 2 + (i % 4);
      const b = 3 + (i % 5);
      const x = 2 + i;
      const c = a * (x + b);
      list.push(
        makeQ(
          `Tìm giá trị x biết ${a}(x + ${b}) = ${c}:`,
          `x = ${x}`,
          [`x = ${x + b}`, `x = ${x + 1}`, `x = ${x - 1}`, `x = ${x + 3}`],
          `Chia hai vế cho ${a} được x + ${b} = ${x + b} ⇒ x = ${x}.`,
          i
        )
      );
    }
  }

  // 60..89 Vận dụng
  for (let i = 0; i < 30; i++) {
    const mode = i % 2;
    if (mode === 0) {
      const a = 4 + (i % 5);
      const b = 2 + (i % 4);
      const x = 2 + (i % 7);
      const y = 1 + (i % 5);
      const ans = a * x * x - b * y;
      list.push(
        makeQ(
          `Cho biểu thức M = ${a}x² - ${b}y. Khi x = ${x} và y = ${y} thì giá trị của M bằng:`,
          String(ans),
          numDistractors(ans).slice(0, 3),
          `M = ${a} × ${x}² - ${b} × ${y} = ${a * x * x} - ${b * y} = ${ans}.`,
          i
        )
      );
    } else {
      const k = 3 + (i % 5);
      const r = 4 + i;
      const sum = k * r + r;
      list.push(
        makeQ(
          `Tổng của một số tự nhiên x và ${k} lần số đó bằng ${sum}. Số tự nhiên x đó là:`,
          String(r),
          numDistractors(r).slice(0, 3),
          `Ta có x + ${k}x = ${sum} ⇔ ${k + 1}x = ${sum} ⇒ x = ${r}.`,
          i
        )
      );
    }
  }

  // 90..99 Màn 10 Vận dụng cao
  for (let i = 0; i < 10; i++) {
    const a = 5 + i;
    const b = 2 + i;
    const x = 4 + i * 2;
    const c = a * x - b * x;
    list.push(
      makeQ(
        `Tìm nghiệm x của phương trình ${a}x - ${c} = ${b}x + 0:`,
        `x = ${x}`,
        [`x = ${x + 1}`, `x = ${x - 1}`, `x = ${x + 3}`, `x = ${x - 2}`],
        `Chuyển vế ta được (${a} - ${b})x = ${c} ⇒ ${a - b}x = ${c} ⇒ x = ${x}.`,
        i
      )
    );
  }
  return list;
}

// WORLD 5: Đỉnh Cao Dãy Số & Quy Luật (100 questions)
export function generateWorld5Math(): RawQ[] {
  const list: RawQ[] = [];
  // 0..29 Nhận biết
  for (let i = 0; i < 30; i++) {
    const mode = i % 3;
    if (mode === 0) {
      const start = 2 + (i % 9);
      const diff = 3 + (i % 7);
      const seq = [0, 1, 2, 3, 4].map((k) => start + k * diff);
      const ans = start + 5 * diff;
      list.push(
        makeQ(
          `Điền số tiếp theo vào dãy số quy luật sau: ${seq.join(', ')}, ...`,
          String(ans),
          [String(ans + diff), String(ans - 1), String(ans + 2), String(ans - diff + 1)],
          `Đây là dãy số cách đều cộng thêm ${diff} mỗi bước: ${seq[4]} + ${diff} = ${ans}.`,
          i
        )
      );
    } else if (mode === 1) {
      const k = Math.floor(i / 3);
      const start = 1 + k;
      const mult = 2 + (k % 2);
      const seq = [0, 1, 2, 3].map((step) => start * Math.pow(mult, step));
      const ans = start * Math.pow(mult, 4);
      list.push(
        makeQ(
          `Tìm số hạng tiếp theo trong dãy cấp số nhân: ${seq.join(', ')}, ...`,
          String(ans),
          [String(ans + seq[3]), String(ans * mult), String(ans - mult), String(seq[3] + mult)],
          `Mỗi số hạng sau bằng số liền trước nhân ${mult}: ${seq[3]} × ${mult} = ${ans}.`,
          i
        )
      );
    } else {
      const offset = i;
      const seq = [1, 2, 3, 4, 5].map((n) => (n + offset) * (n + offset));
      const ans = (6 + offset) * (6 + offset);
      list.push(
        makeQ(
          `Quan sát dãy số chính phương: ${seq.join(', ')}, ... Số tiếp theo là:`,
          String(ans),
          numDistractors(ans).slice(0, 3),
          `Dãy gồm bình phương các số tự nhiên liên tiếp, số tiếp theo là ${6 + offset}² = ${ans}.`,
          i
        )
      );
    }
  }

  // 30..59 Thông hiểu
  for (let i = 0; i < 30; i++) {
    const mode = i % 2;
    if (mode === 0) {
      const start = 3 + (i % 6);
      const d = 2 + (i % 5);
      const n = 10 + (i % 15);
      const ans = start + (n - 1) * d;
      list.push(
        makeQ(
          `Cho dãy số cách đều: ${start}, ${start + d}, ${start + 2 * d}, ... Hỏi số hạng thứ ${n} của dãy là số nào?`,
          String(ans),
          numDistractors(ans).slice(0, 3),
          `Số hạng thứ n = số đầu + (n - 1) × khoảng cách = ${start} + (${n} - 1) × ${d} = ${ans}.`,
          i
        )
      );
    } else {
      const start = 2 + (i % 5);
      const d = 3 + (i % 4);
      const count = 12 + i;
      const end = start + (count - 1) * d;
      list.push(
        makeQ(
          `Dãy số cách đều ${start}, ${start + d}, ..., ${end} có tất cả bao nhiêu số hạng?`,
          `${count} số`,
          numDistractors(count, 'số').slice(0, 3),
          `Số số hạng = (${end} - ${start}) : ${d} + 1 = ${count} số.`,
          i
        )
      );
    }
  }

  // 60..89 Vận dụng
  for (let i = 0; i < 30; i++) {
    const mode = i % 2;
    if (mode === 0) {
      const n = 10 + i * 2;
      const ans = (n * (n + 1)) / 2;
      list.push(
        makeQ(
          `Tính tổng các số tự nhiên liên tiếp S = 1 + 2 + 3 + ... + ${n}:`,
          ans.toLocaleString('vi-VN'),
          [
            (ans + n).toLocaleString('vi-VN'),
            (ans - n).toLocaleString('vi-VN'),
            (ans + 10).toLocaleString('vi-VN'),
            (n * n).toLocaleString('vi-VN')
          ],
          `Theo công thức Gauss: S = ${n} × (${n} + 1) / 2 = ${ans.toLocaleString('vi-VN')}.`,
          i
        )
      );
    } else {
      const a = 2 + (i % 5);
      const b = 3 + (i % 6);
      const c = a + b;
      const d = b + c;
      const e = c + d;
      const ans = d + e;
      list.push(
        makeQ(
          `Cho dãy số theo quy luật cộng hai số trước thành số sau: ${a}, ${b}, ${c}, ${d}, ${e}, ... Số tiếp theo là:`,
          String(ans),
          numDistractors(ans).slice(0, 3),
          `Mỗi số bằng tổng 2 số ngay trước nó: ${d} + ${e} = ${ans}.`,
          i
        )
      );
    }
  }

  // 90..99 Màn 10 Vận dụng cao
  for (let i = 0; i < 10; i++) {
    const count = 10 + i;
    const start = 2;
    const end = 2 * count;
    const ans = ((start + end) * count) / 2;
    list.push(
      makeQ(
        `Tính tổng dãy số chẵn liên tiếp: 2 + 4 + 6 + ... + ${end} (gồm ${count} số hạng):`,
        String(ans),
        numDistractors(ans).slice(0, 3),
        `Tổng = (Số đầu + Số cuối) × Số số hạng / 2 = (${start} + ${end}) × ${count} / 2 = ${ans}.`,
        i
      )
    );
  }
  return list;
}

// WORLD 6: Tháp Góc & Đường Thẳng (100 questions)
export function generateWorld6Math(): RawQ[] {
  const list: RawQ[] = [];
  // 0..29 Nhận biết
  for (let i = 0; i < 30; i++) {
    const mode = i % 3;
    if (mode === 0) {
      const angle = 15 + i * 2;
      const ans = 180 - angle;
      list.push(
        makeQ(
          `Cho hai góc kề bù, biết một góc có số đo ${angle}°. Số đo góc còn lại là:`,
          `${ans}°`,
          [`${90 - Math.min(89, angle)}°`, `${ans + 10}°`, `${ans - 10}°`, `${angle}°`],
          `Hai góc kề bù có tổng số đo bằng 180°, nên góc còn lại = 180° - ${angle}° = ${ans}°.`,
          i
        )
      );
    } else if (mode === 1) {
      const angle = 12 + i * 2;
      const ans = 90 - angle;
      list.push(
        makeQ(
          `Hai góc phụ nhau có một góc bằng ${angle}°. Góc còn lại có số đo là:`,
          `${ans}°`,
          [`${180 - angle}°`, `${ans + 10}°`, `${ans - 5}°`, `${angle}°`],
          `Hai góc phụ nhau có tổng bằng 90°, nên góc còn lại = 90° - ${angle}° = ${ans}°.`,
          i
        )
      );
    } else {
      const deg = [25, 35, 48, 60, 75, 89, 95, 110, 125, 145, 165, 175][i % 12];
      const kind = deg < 90 ? 'Góc nhọn' : deg === 90 ? 'Góc vuông' : deg < 180 ? 'Góc tù' : 'Góc bẹt';
      list.push(
        makeQ(
          `Góc có số đo ${deg}° (xét trong lần phân loại #${i + 1}) được gọi là loại góc nào?`,
          kind,
          ['Góc nhọn', 'Góc vuông', 'Góc tù', 'Góc bẹt'],
          `Góc lớn hơn 0° và nhỏ hơn 90° là góc nhọn; lớn hơn 90° và nhỏ hơn 180° là góc tù.`,
          i
        )
      );
    }
  }

  // 30..59 Thông hiểu
  for (let i = 0; i < 30; i++) {
    const mode = i % 3;
    if (mode === 0) {
      const angle = 40 + i * 3;
      list.push(
        makeQ(
          `Hai đường thẳng cắt nhau tạo thành cặp góc đối đỉnh. Biết một góc bằng ${angle}°, góc đối đỉnh với nó có số đo:`,
          `${angle}°`,
          [`${180 - angle}°`, `${90}°`, `${angle + 15}°`, `${Math.abs(90 - angle)}°`],
          `Hai góc đối đỉnh thì luôn bằng nhau nên góc đối đỉnh cũng bằng ${angle}°.`,
          i
        )
      );
    } else if (mode === 1) {
      const total = 48 + i * 4;
      const ans = total / 2;
      list.push(
        makeQ(
          `Tia Oz là tia phân giác của góc xOy có số đo ${total}°. Số đo góc xOz là:`,
          `${ans}°`,
          [`${total}°`, `${ans + 10}°`, `${ans - 6}°`, `${180 - total}°`],
          `Tia phân giác chia góc thành hai góc bằng nhau: ${total}° : 2 = ${ans}°.`,
          i
        )
      );
    } else {
      const a = 35 + i * 3;
      const ans = 180 - a;
      list.push(
        makeQ(
          `Đường thẳng c cắt hai đường thẳng song song a và b. Biết một cặp góc trong cùng phía có một góc bằng ${a}°, góc còn lại bằng:`,
          `${ans}°`,
          [`${a}°`, `${90}°`, `${ans + 15}°`, `${ans - 12}°`],
          `Hai góc trong cùng phía của hai đường thẳng song song bù nhau (tổng 180°): 180° - ${a}° = ${ans}°.`,
          i
        )
      );
    }
  }

  // 60..89 Vận dụng
  for (let i = 0; i < 30; i++) {
    const mode = i % 2;
    if (mode === 0) {
      const g = 38 + i * 3;
      list.push(
        makeQ(
          `Cho hai đường thẳng song song m // n bị cắt bởi đường thẳng d. Nếu một góc nhọn bằng ${g}° thì góc đồng vị tương ứng với nó bằng:`,
          `${g}°`,
          [`${180 - g}°`, `${90 + (g % 30)}°`, `${g + 20}°`, `${Math.abs(90 - g)}°`],
          `Khi đường thẳng cắt hai đường thẳng song song, hai góc đồng vị luôn bằng nhau = ${g}°.`,
          i
        )
      );
    } else {
      const k = 2 + (i % 4);
      const small = Math.round(180 / (k + 1));
      const adjustedSmall = 15 + i * 2;
      const big = 180 - adjustedSmall;
      list.push(
        makeQ(
          `Hai góc kề bù có hiệu số đo bằng ${big - adjustedSmall}°. Số đo của góc lớn hơn là:`,
          `${big}°`,
          [`${adjustedSmall}°`, `${big + 10}°`, `${big - 10}°`, `90°`],
          `Tổng hai góc bằng 180°, hiệu bằng ${big - adjustedSmall}° ⇒ góc lớn = (180 + ${big - adjustedSmall}) / 2 = ${big}°.`,
          i
        )
      );
    }
  }

  // 90..99 Màn 10 Vận dụng cao
  for (let i = 0; i < 10; i++) {
    const a = 40 + i * 4;
    const b = 30 + i * 2;
    const ans = a + b;
    list.push(
      makeQ(
        `Cho tia Ox song song với tia By và điểm M nằm giữa tạo góc zic-zac: góc tại O bằng ${a}°, góc tại B bằng ${b}° (cùng phía mở về M). Số đo góc ở đỉnh M bằng:`,
        `${ans}°`,
        [`${Math.abs(a - b)}°`, `${180 - ans}°`, `${ans + 15}°`, `${ans - 10}°`],
        `Kẻ đường thẳng qua M song song với hai tia, áp dụng hai góc so le trong ta có góc M = ${a}° + ${b}° = ${ans}°.`,
        i
      )
    );
  }
  return list;
}

// WORLD 7: Đảo Tam Giác & Hình Phẳng (100 questions)
export function generateWorld7Math(): RawQ[] {
  const list: RawQ[] = [];
  // 0..29 Nhận biết
  for (let i = 0; i < 30; i++) {
    const mode = i % 3;
    if (mode === 0) {
      const a = 30 + (i % 10) * 4;
      const b = 40 + (i % 8) * 5;
      const ans = 180 - a - b;
      list.push(
        makeQ(
          `Một tam giác có hai góc lần lượt đo được ${a}° và ${b}°. Số đo góc thứ ba là:`,
          `${ans}°`,
          [`${180 - a}°`, `${ans + 10}°`, `${ans - 10}°`, `${a + b}°`],
          `Tổng ba góc trong tam giác bằng 180°, nên góc thứ ba = 180° - (${a}° + ${b}°) = ${ans}°.`,
          i
        )
      );
    } else if (mode === 1) {
      const side = 4 + i;
      const ans = side * 4;
      list.push(
        makeQ(
          `Chu vi của hình vuông có độ dài cạnh ${side} cm bằng bao nhiêu?`,
          `${ans} cm`,
          [`${side * side} cm`, `${side * 2} cm`, `${ans + 4} cm`, `${ans - 2} cm`],
          `Chu vi hình vuông = 4 × cạnh = 4 × ${side} = ${ans} cm.`,
          i
        )
      );
    } else {
      const w = 4 + (i % 7);
      const l = w + 3 + (i % 8);
      const ans = l * w;
      list.push(
        makeQ(
          `Hình chữ nhật có chiều dài ${l} cm và chiều rộng ${w} cm (mẫu #${i + 1}) có diện tích bằng:`,
          `${ans} cm²`,
          [`${2 * (l + w)} cm²`, `${ans + w} cm²`, `${ans - l} cm²`, `${l + w} cm²`],
          `Diện tích hình chữ nhật = dài × rộng = ${l} × ${w} = ${ans} cm².`,
          i
        )
      );
    }
  }

  // 30..59 Thông hiểu
  for (let i = 0; i < 30; i++) {
    const mode = i % 3;
    if (mode === 0) {
      const base = 6 + i;
      const height = 4 + (i % 9) * 2;
      const ans = (base * height) / 2;
      list.push(
        makeQ(
          `Một hình tam giác có độ dài đáy ${base} cm và chiều cao tương ứng ${height} cm. Diện tích tam giác đó là:`,
          `${ans} cm²`,
          [`${base * height} cm²`, `${ans + base} cm²`, `${ans - 2} cm²`, `${base + height} cm²`],
          `Diện tích tam giác = (đáy × cao) / 2 = (${base} × ${height}) / 2 = ${ans} cm².`,
          i
        )
      );
    } else if (mode === 1) {
      const a = 6 + i;
      const b = a + 4;
      const h = 4 + (i % 6) * 2;
      const ans = ((a + b) * h) / 2;
      list.push(
        makeQ(
          `Hình thang có hai đáy dài ${a} cm và ${b} cm, chiều cao ${h} cm. Diện tích hình thang bằng:`,
          `${ans} cm²`,
          [`${(a + b) * h} cm²`, `${ans + h} cm²`, `${a * b} cm²`, `${ans - 4} cm²`],
          `S = (đáy lớn + đáy nhỏ) × cao / 2 = (${a} + ${b}) × ${h} / 2 = ${ans} cm².`,
          i
        )
      );
    } else {
      const k = Math.floor(i / 3);
      const topAngle = 36 + k * 8;
      const ans = (180 - topAngle) / 2;
      list.push(
        makeQ(
          `Tam giác ABC cân tại đỉnh A, biết góc ở đỉnh A = ${topAngle}°. Số đo góc ở đáy B bằng:`,
          `${ans}°`,
          [`${topAngle}°`, `${180 - topAngle}°`, `${ans + 10}°`, `${ans - 5}°`],
          `Hai góc ở đáy tam giác cân bằng nhau: (180° - ${topAngle}°) / 2 = ${ans}°.`,
          i
        )
      );
    }
  }

  // 60..89 Vận dụng
  for (let i = 0; i < 30; i++) {
    const mode = i % 2;
    if (mode === 0) {
      const triples = [
        [3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]
      ];
      const [a, b, c] = triples[i % triples.length];
      const scale = Math.floor(i / triples.length) + 1;
      const sa = a * scale;
      const sb = b * scale;
      const sc = c * scale;
      list.push(
        makeQ(
          `Một tam giác vuông có độ dài hai cạnh góc vuông lần lượt là ${sa} cm và ${sb} cm. Độ dài cạnh huyền là:`,
          `${sc} cm`,
          [`${sa + sb} cm`, `${sc + 2} cm`, `${sc - 2} cm`, `${sb + 1} cm`],
          `Theo định lý Pythagore: cạnh huyền² = ${sa}² + ${sb}² = ${sa * sa + sb * sb} = ${sc}² ⇒ cạnh huyền = ${sc} cm.`,
          i
        )
      );
    } else {
      const w = 6 + i;
      const diff = 4 + (i % 5) * 2;
      const l = w + diff;
      const perim = 2 * (l + w);
      const ans = l * w;
      list.push(
        makeQ(
          `Một mảnh đất hình chữ nhật có chu vi ${perim} m, chiều dài hơn chiều rộng ${diff} m. Diện tích mảnh đất đó là:`,
          `${ans} m²`,
          numDistractors(ans, 'm²').slice(0, 3),
          `Nửa chu vi = ${perim / 2} m. Rộng = ${w} m, dài = ${l} m ⇒ Diện tích = ${l} × ${w} = ${ans} m².`,
          i
        )
      );
    }
  }

  // 90..99 Màn 10 Vận dụng cao
  for (let i = 0; i < 10; i++) {
    const r = 2 + i;
    const area = (3.14 * r * r).toFixed(2).replace('.', ',');
    const perim = (2 * 3.14 * r).toFixed(2).replace('.', ',');
    list.push(
      makeQ(
        `Một bồn hoa hình tròn có bán kính r = ${r} m (lấy π ≈ 3,14). Diện tích của bồn hoa đó là:`,
        `${area} m²`,
        [`${perim} m²`, `${(3.14 * r * (r + 1)).toFixed(2).replace('.', ',')} m²`, `${(r * r * 3).toFixed(2).replace('.', ',')} m²`],
        `Diện tích hình tròn S = π × r² ≈ 3,14 × ${r}² = ${area} m².`,
        i
      )
    );
  }
  return list;
}

// WORLD 8: Lâu Đài Hình Khối Không Gian (100 questions)
export function generateWorld8Math(): RawQ[] {
  const list: RawQ[] = [];
  // 0..29 Nhận biết
  for (let i = 0; i < 30; i++) {
    const mode = i % 3;
    if (mode === 0) {
      const side = 2 + (i % 12);
      const ans = side * side * side;
      list.push(
        makeQ(
          `Thể tích của hình lập phương có độ dài cạnh ${side} cm (lần tính #${i + 1}) bằng:`,
          `${ans} cm³`,
          [`${side * side * 6} cm³`, `${side * 12} cm³`, `${ans + side} cm³`, `${side * side} cm³`],
          `Thể tích hình lập phương V = cạnh³ = ${side}³ = ${ans} cm³.`,
          i
        )
      );
    } else if (mode === 1) {
      const a = 3 + (i % 5);
      const b = 4 + (i % 6);
      const c = 2 + (i % 7);
      const ans = a * b * c;
      list.push(
        makeQ(
          `Hình hộp chữ nhật có ba kích thước dài ${a} cm, rộng ${b} cm, cao ${c} cm có thể tích là:`,
          `${ans} cm³`,
          [`${2 * (a + b) * c} cm³`, `${a + b + c} cm³`, `${ans + c} cm³`, `${a * b} cm³`],
          `Thể tích hình hộp chữ nhật V = a × b × c = ${a} × ${b} × ${c} = ${ans} cm³.`,
          i
        )
      );
    } else {
      const shapes = [
        { name: 'hình lập phương', q: 'số mặt', ans: '6 mặt', d: ['4 mặt', '8 mặt', '12 mặt'] },
        { name: 'hình hộp chữ nhật', q: 'số đỉnh', ans: '8 đỉnh', d: ['6 đỉnh', '12 đỉnh', '4 đỉnh'] },
        { name: 'hình hộp chữ nhật', q: 'số cạnh', ans: '12 cạnh', d: ['8 cạnh', '6 cạnh', '10 cạnh'] },
        { name: 'hình lăng trụ đứng tam giác', q: 'số mặt bên', ans: '3 mặt bên', d: ['2 mặt bên', '4 mặt bên', '5 mặt bên'] },
        { name: 'hình lăng trụ đứng tam giác', q: 'tổng số mặt (cả đáy và bên)', ans: '5 mặt', d: ['3 mặt', '6 mặt', '4 mặt'] }
      ];
      const item = shapes[i % shapes.length];
      list.push(
        makeQ(
          `Đặc điểm hình học không gian #${i + 1}: Một ${item.name} có ${item.q} bằng bao nhiêu?`,
          item.ans,
          item.d,
          `Theo tính chất hình khối: ${item.name} có ${item.ans}.`,
          i
        )
      );
    }
  }

  // 30..59 Thông hiểu
  for (let i = 0; i < 30; i++) {
    const mode = i % 2;
    if (mode === 0) {
      const side = 3 + i;
      const ans = 4 * side * side;
      list.push(
        makeQ(
          `Diện tích xung quanh của hình lập phương cạnh ${side} cm là:`,
          `${ans} cm²`,
          [`${6 * side * side} cm²`, `${side * side * side} cm²`, `${ans + side} cm²`, `${side * 4} cm²`],
          `Diện tích xung quanh hình lập phương = 4 × cạnh² = 4 × ${side}² = ${ans} cm².`,
          i
        )
      );
    } else {
      const a = 4 + (i % 7);
      const b = 3 + (i % 5);
      const h = 5 + (i % 6);
      const ans = 2 * (a + b) * h;
      list.push(
        makeQ(
          `Hình hộp chữ nhật có đáy dài ${a} cm, rộng ${b} cm và chiều cao ${h} cm. Diện tích xung quanh là:`,
          `${ans} cm²`,
          [`${a * b * h} cm²`, `${(a + b) * h} cm²`, `${ans + 2 * a * b} cm²`, `${ans - 10} cm²`],
          `Sxq = chu vi đáy × chiều cao = 2 × (${a} + ${b}) × ${h} = ${ans} cm².`,
          i
        )
      );
    }
  }

  // 60..89 Vận dụng
  for (let i = 0; i < 30; i++) {
    const mode = i % 2;
    if (mode === 0) {
      const baseArea = 12 + i * 2;
      const h = 4 + (i % 7);
      const ans = baseArea * h;
      list.push(
        makeQ(
          `Một hình lăng trụ đứng có diện tích đáy ${baseArea} cm² và chiều cao ${h} cm. Thể tích hình lăng trụ đứng bằng:`,
          `${ans} cm³`,
          numDistractors(ans, 'cm³').slice(0, 3),
          `Thể tích lăng trụ đứng V = S_đáy × h = ${baseArea} × ${h} = ${ans} cm³.`,
          i
        )
      );
    } else {
      const a = 2 + (i % 3);
      const b = 1 + (i % 3);
      const h = 1 + (i % 2);
      const volM3 = a * b * h;
      const liters = volM3 * 1000;
      list.push(
        makeQ(
          `Một bể cá hình hộp chữ nhật (mẫu #${i + 1}) dài ${a} m, rộng ${b} m, cao ${h} m. Bể chứa tối đa bao nhiêu lít nước? (1 m³ = 1 000 lít)`,
          `${liters.toLocaleString('vi-VN')} lít`,
          [
            `${(volM3 * 100).toLocaleString('vi-VN')} lít`,
            `${(volM3 * 10).toLocaleString('vi-VN')} lít`,
            `${((volM3 + 1) * 1000).toLocaleString('vi-VN')} lít`
          ],
          `Thể tích = ${a} × ${b} × ${h} = ${volM3} m³ = ${liters.toLocaleString('vi-VN')} lít.`,
          i
        )
      );
    }
  }

  // 90..99 Màn 10 Vận dụng cao
  for (let i = 0; i < 10; i++) {
    const side = 4 + i;
    const totalArea = 6 * side * side;
    list.push(
      makeQ(
        `Người ta cần sơn toàn bộ 6 mặt ngoài của một thùng gỗ hình lập phương cạnh ${side} dm. Tổng diện tích cần sơn là:`,
        `${totalArea} dm²`,
        [`${4 * side * side} dm²`, `${side * side * side} dm²`, `${totalArea + 12} dm²`, `${totalArea - 8} dm²`],
        `Diện tích toàn phần hình lập phương = 6 × cạnh² = 6 × ${side}² = ${totalArea} dm².`,
        i
      )
    );
  }
  return list;
}

// WORLD 9: Trạm Thống Kê & Xác Suất (100 questions)
export function generateWorld9Math(): RawQ[] {
  const list: RawQ[] = [];
  // 0..29 Nhận biết
  for (let i = 0; i < 30; i++) {
    const mode = i % 3;
    if (mode === 0) {
      const a = 6 + (i % 4);
      const b = 8 + (i % 5);
      const c = 10 + (i % 6);
      const sum = a + b + c;
      const rem = sum % 3;
      const cAdj = c + (3 - rem) % 3;
      const mean = (a + b + cAdj) / 3;
      list.push(
        makeQ(
          `Số trung bình cộng của ba số ${a}, ${b}, ${cAdj} (bài tập #${i + 1}) bằng bao nhiêu?`,
          String(mean),
          numDistractors(mean).slice(0, 3),
          `Trung bình cộng = (${a} + ${b} + ${cAdj}) / 3 = ${a + b + cAdj} / 3 = ${mean}.`,
          i
        )
      );
    } else if (mode === 1) {
      const diceEvents = [
        { desc: 'số chấm chẵn (2, 4, 6)', prob: '1/2', d: ['1/6', '1/3', '2/3'] },
        { desc: 'số chấm lẻ (1, 3, 5)', prob: '1/2', d: ['1/3', '1/6', '5/6'] },
        { desc: 'số chấm chia hết cho 3 (3, 6)', prob: '1/3', d: ['1/2', '1/6', '2/3'] },
        { desc: 'mặt có đúng 6 chấm', prob: '1/6', d: ['1/3', '1/2', '1/5'] },
        { desc: 'số chấm lớn hơn 4 (5, 6)', prob: '1/3', d: ['2/3', '1/6', '1/2'] }
      ];
      const ev = diceEvents[i % diceEvents.length];
      list.push(
        makeQ(
          `Gieo một con xúc xắc cân đối 6 mặt một lần (lượt #${i + 1}). Xác suất để mặt xuất hiện có ${ev.desc} là:`,
          ev.prob,
          ev.d,
          `Xúc xắc có 6 mặt đồng khả năng, nên xác suất thu được là ${ev.prob}.`,
          i
        )
      );
    } else {
      const k = Math.floor(i / 3);
      const v = 2 + k;
      const other1 = v + 2;
      const other2 = v - 1;
      list.push(
        makeQ(
          `Cho mẫu số liệu điểm kiểm tra: ${other1}, ${v}, ${other2}, ${v}, ${v + 3}, ${v}. Giá trị xuất hiện nhiều nhất (mốt) là:`,
          String(v),
          [String(other1), String(other2), String(v + 3), String(v + 1)],
          `Giá trị ${v} xuất hiện 3 lần, nhiều hơn tất cả các giá trị khác.`,
          i
        )
      );
    }
  }

  // 30..59 Thông hiểu
  for (let i = 0; i < 30; i++) {
    const mode = i % 2;
    if (mode === 0) {
      const red = 2 + (i % 5);
      const blue = 3 + (i % 6);
      const yellow = 1 + (i % 4);
      const total = red + blue + yellow;
      const ans = fmtFrac(red, total);
      list.push(
        makeQ(
          `Trong một hộp có ${red} viên bi đỏ, ${blue} viên bi xanh và ${yellow} viên bi vàng. Lấy ngẫu nhiên 1 viên bi, xác suất lấy được bi đỏ là:`,
          ans,
          [
            fmtFrac(blue, total),
            fmtFrac(yellow, total),
            fmtFrac(red + 1, total),
            fmtFrac(red, blue + yellow)
          ],
          `Tổng số bi = ${total}. Xác suất lấy bi đỏ = ${red}/${total} = ${ans}.`,
          i
        )
      );
    } else {
      const k = Math.floor(i / 2);
      const shirts = 2 + Math.floor(k / 3);
      const pants = 3 + (k % 3) * 2;
      const ans = shirts * pants;
      list.push(
        makeQ(
          `Bạn học sinh có ${shirts} chiếc áo khác nhau và ${pants} chiếc quần khác nhau. Có bao nhiêu cách chọn một bộ gồm 1 áo và 1 quần?`,
          `${ans} cách`,
          [`${shirts + pants} cách`, `${ans + 2} cách`, `${ans - 1} cách`, `${shirts * 2} cách`],
          `Theo quy tắc nhân: có ${shirts} × ${pants} = ${ans} cách phối đồ.`,
          i
        )
      );
    }
  }

  // 60..89 Vận dụng
  for (let i = 0; i < 30; i++) {
    const mode = i % 2;
    if (mode === 0) {
      const n = 10 + i * 2;
      const evenCount = n / 2;
      const ans = fmtFrac(evenCount, n);
      list.push(
        makeQ(
          `Viết các số từ 1 đến ${n} lên ${n} tấm thẻ giống nhau rồi rút ngẫu nhiên 1 thẻ. Xác suất rút được thẻ ghi số chẵn là:`,
          ans,
          ['1/3', '1/4', fmtFrac(1, n), '2/3'],
          `Từ 1 đến ${n} có đúng ${evenCount} số chẵn trên ${n} thẻ, nên xác suất = ${evenCount}/${n} = ${ans}.`,
          i
        )
      );
    } else {
      const d1 = 3 + (i % 5);
      const d2 = 4 + (i % 6);
      const d3 = 2 + (i % 4);
      const ans = d1 * d2 * d3;
      list.push(
        makeQ(
          `Từ thành phố A đến B có ${d1} con đường, từ B đến C có ${d2} con đường, từ C đến D có ${d3} con đường. Số cách đi từ A qua B, C rồi tới D là:`,
          `${ans} cách`,
          [`${d1 + d2 + d3} cách`, `${ans + d1} cách`, `${ans - d3} cách`, `${d1 * d2} cách`],
          `Số đường đi = ${d1} × ${d2} × ${d3} = ${ans} cách.`,
          i
        )
      );
    }
  }

  // 90..99 Màn 10 Vận dụng cao
  for (let i = 0; i < 10; i++) {
    const total = 35 + i * 2;
    const math = 18 + i;
    const tin = 14 + i;
    const both = 5 + (i % 4);
    const ans = total - (math + tin - both);
    list.push(
      makeQ(
        `Lớp có ${total} bạn: ${math} bạn thích Toán, ${tin} bạn thích Cờ vua và ${both} bạn thích cả hai môn. Số bạn không thích môn nào trong hai môn trên là:`,
        `${ans} bạn`,
        numDistractors(ans, 'bạn').slice(0, 3),
        `Số bạn thích ít nhất 1 môn = ${math} + ${tin} - ${both} = ${math + tin - both}. Số bạn không thích môn nào = ${total} - ${math + tin - both} = ${ans} bạn.`,
        i
      )
    );
  }
  return list;
}

// WORLD 10: Thành Trì Toán Đố Tổng Hợp (100 questions)
export function generateWorld10Math(): RawQ[] {
  const list: RawQ[] = [];
  // 0..29 Nhận biết
  for (let i = 0; i < 30; i++) {
    const mode = i % 3;
    if (mode === 0) {
      const k = Math.floor(i / 3);
      const v = 30 + k * 5;
      const t = 2 + (k % 3);
      const ans = v * t;
      list.push(
        makeQ(
          `Một xe máy đi liên tục trong ${t} giờ với tốc độ trung bình ${v} km/h. Quãng đường đi được là:`,
          `${ans} km`,
          numDistractors(ans, 'km').slice(0, 3),
          `Quãng đường s = v × t = ${v} × ${t} = ${ans} km.`,
          i
        )
      );
    } else if (mode === 1) {
      const sum = 30 + i * 2;
      const diff = 4 + (i % 6) * 2;
      const big = (sum + diff) / 2;
      list.push(
        makeQ(
          `Tổng hai số bằng ${sum} và hiệu hai số bằng ${diff}. Giá trị của số lớn là:`,
          String(big),
          numDistractors(big).slice(0, 3),
          `Số lớn = (Tổng + Hiệu) / 2 = (${sum} + ${diff}) / 2 = ${big}.`,
          i
        )
      );
    } else {
      const k = Math.floor(i / 3);
      const hours = 1 + k;
      const mins = 15 + (k % 3) * 15;
      const totalMins = hours * 60 + mins;
      list.push(
        makeQ(
          `Đổi thời gian ${hours} giờ ${mins} phút sang đơn vị phút ta được kết quả:`,
          `${totalMins} phút`,
          [`${hours * 100 + mins} phút`, `${totalMins + 30} phút`, `${totalMins - 30} phút`, `${hours * 60} phút`],
          `1 giờ = 60 phút ⇒ ${hours} giờ ${mins} phút = ${hours} × 60 + ${mins} = ${totalMins} phút.`,
          i
        )
      );
    }
  }

  // 30..59 Thông hiểu
  for (let i = 0; i < 30; i++) {
    const mode = i % 2;
    if (mode === 0) {
      const v1 = 35 + (i % 5) * 5;
      const v2 = 25 + (i % 4) * 5;
      const t = 2 + (i % 3);
      const dist = (v1 + v2) * t;
      list.push(
        makeQ(
          `Hai xe đi ngược chiều từ hai đầu quãng đường dài ${dist} km với vận tốc ${v1} km/h và ${v2} km/h. Hai xe gặp nhau sau bao lâu?`,
          `${t} giờ`,
          [`${t + 1} giờ`, `${t + 2} giờ`, `${Math.max(1, t - 1)} giờ`, `${t + 3} giờ`],
          `Tổng vận tốc = ${v1} + ${v2} = ${v1 + v2} km/h. Thời gian gặp nhau = ${dist} : ${v1 + v2} = ${t} giờ.`,
          i
        )
      );
    } else {
      const k = Math.floor(i / 2);
      const childAge = 5 + k;
      const ratio = 3 + (k % 2);
      const parentAge = childAge * ratio;
      const yearsAgo = 2 + (k % 3);
      const pastSum = childAge + parentAge - 2 * yearsAgo;
      list.push(
        makeQ(
          `Hiện nay tuổi mẹ gấp ${ratio} lần tuổi con. Biết ${yearsAgo} năm trước tổng số tuổi hai mẹ con là ${pastSum} tuổi. Tuổi con hiện nay là:`,
          `${childAge} tuổi`,
          numDistractors(childAge, 'tuổi').slice(0, 3),
          `Tổng tuổi hiện nay = ${pastSum} + 2 × ${yearsAgo} = ${childAge + parentAge}. Tuổi con = ${childAge + parentAge} / (${ratio} + 1) = ${childAge} tuổi.`,
          i
        )
      );
    }
  }

  // 60..89 Vận dụng
  for (let i = 0; i < 30; i++) {
    const mode = i % 2;
    if (mode === 0) {
      const aTime = [4, 6, 10, 12][i % 4];
      const bTime = aTime === 4 ? 12 : aTime === 6 ? 12 : aTime === 10 ? 15 : 12;
      const together = aTime === 4 ? 3 : aTime === 6 ? 4 : aTime === 10 ? 6 : 6;
      const variant = i + 1;
      list.push(
        makeQ(
          `Bài toán năng suất #${variant}: Vòi 1 chảy một mình đầy bể trong ${aTime} giờ, vòi 2 chảy một mình đầy bể trong ${bTime} giờ. Mở cả 2 vòi cùng lúc thì sau mấy giờ đầy bể?`,
          `${together} giờ`,
          [`${together + 2} giờ`, `${together + 1} giờ`, `${aTime + bTime} giờ`, `${Math.max(1, together - 1)} giờ`],
          `Trong 1 giờ cả 2 vòi chảy được 1/${aTime} + 1/${bTime} = 1/${together} bể, nên đầy sau ${together} giờ.`,
          i
        )
      );
    } else {
      const v1 = 40 + (i % 5) * 5;
      const v2 = v1 + 10 + (i % 3) * 5;
      const gap = (v2 - v1) * (2 + (i % 3));
      const ans = gap / (v2 - v1);
      list.push(
        makeQ(
          `Xe tải chạy với vận tốc ${v1} km/h xuất phát trước xe con ${gap} km. Xe con đuổi theo cùng chiều với vận tốc ${v2} km/h (lượt #${i + 1}). Sau mấy giờ xe con đuổi kịp?`,
          `${ans} giờ`,
          [`${ans + 1} giờ`, `${ans + 2} giờ`, `${Math.max(1, ans - 1)} giờ`, `${ans + 3} giờ`],
          `Hiệu vận tốc = ${v2} - ${v1} = ${v2 - v1} km/h. Thời gian đuổi kịp = ${gap} : ${v2 - v1} = ${ans} giờ.`,
          i
        )
      );
    }
  }

  // 90..99 Màn 10 Vận dụng cao (Olympic Toán)
  for (let i = 0; i < 10; i++) {
    const chickens = 12 + i * 2;
    const dogs = 8 + i;
    const heads = chickens + dogs;
    const legs = chickens * 2 + dogs * 4;
    list.push(
      makeQ(
        `Bài toán dân gian #${i + 1}: Vừa gà vừa chó bó lại cho tròn, có tất cả ${heads} con và ${legs} chân. Hỏi có bao nhiêu con chó?`,
        `${dogs} con`,
        numDistractors(dogs, 'con').slice(0, 3),
        `Giả sử tất cả đều là gà thì có ${heads * 2} chân. Số chân dư ra là ${legs} - ${heads * 2} = ${legs - heads * 2}. Số chó = ${legs - heads * 2} / 2 = ${dogs} con.`,
        i
      )
    );
  }
  return list;
}
