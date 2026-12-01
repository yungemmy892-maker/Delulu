/** Decorative animated orbit artwork (pure CSS motion). Use once per page. */
export function Art() {
  return (
    <div className="art" aria-hidden>
      <span className="ring r1" /><span className="ring r2" /><span className="ring r3" />
      <span className="orb lime" /><span className="orb violet" /><span className="orb pink" />
      <span className="spark s1">✦</span><span className="spark s2">✦</span><span className="spark s3">✦</span>
      <svg className="badge" viewBox="0 0 140 140"><defs><path id="circ" d="M70,70 m-52,0 a52,52 0 1,1 104,0 a52,52 0 1,1 -104,0" /></defs><text><textPath href="#circ">BE DELUSIONAL ✦ START ANYWAY ✦ </textPath></text></svg>
      <b className="art-core">DELU</b>
    </div>
  );
}
