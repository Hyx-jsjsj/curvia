const NS = "cos-wig-customizer";

export const store = {
  get<T>(k: string, fb: T): T {
    try {
      const v = localStorage.getItem(`${NS}:${k}`);
      return v ? (JSON.parse(v) as T) : fb;
    } catch {
      return fb;
    }
  },
  set(k: string, v: unknown) {
    try {
      localStorage.setItem(`${NS}:${k}`, JSON.stringify(v));
    } catch {
      /* 隐私模式静默降级 */
    }
  },
  remove(k: string) {
    try {
      localStorage.removeItem(`${NS}:${k}`);
    } catch {
      /* 静默 */
    }
  },
};
