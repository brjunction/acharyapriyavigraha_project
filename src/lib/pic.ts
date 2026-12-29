/* Pictures kept in the database can be asked for in smaller widths (see /api/media/[id]). Other addresses stay as they are. */
const STORED = /^\/api\/media\/[0-9a-f-]{36}$/;
const WIDTHS = [160, 320, 480, 640, 960];
export const pic = (src: string, w: number) => (STORED.test(src) ? `${src}?w=${WIDTHS.find((x) => x >= w) || 960}` : src);
/** For <img>: the right width for the screen. `sizes` says how wide the picture is shown. */
export const picSet = (src: string, sizes: string) => (STORED.test(src) ? { src: `${src}?w=480`, srcSet: WIDTHS.map((w) => `${src}?w=${w} ${w}w`).join(", "), sizes } : { src });
