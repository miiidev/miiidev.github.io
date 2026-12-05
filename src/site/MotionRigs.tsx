/**
 * Motivated 2D vector motion-graphic rigs for the Tactile Vector Playground aesthetic.
 * All animations are pure GPU-composited CSS transforms/opacity/stroke-dashoffset
 * and automatically settle statically under `prefers-reduced-motion: reduce`.
 */

export function HeroGeometricRig() {
  return (
    <svg
      className="motion-rig hero-geo-rig"
      width="248"
      height="218"
      viewBox="0 0 268 236"
      fill="none"
      aria-hidden="true"
    >
      <circle className="geo-circle" cx="188" cy="156" r="66" />
      <rect className="geo-square" x="54" y="114" width="90" height="90" rx="22" transform="rotate(-12 54 114)" />
      <path
        className="geo-star"
        d="M178 38L195 76L236 82L206 110L213 151L178 130L143 151L150 110L120 82L161 76L178 38Z"
        strokeLinejoin="round"
      />
      <circle className="geo-dot" cx="96" cy="74" r="15" />
    </svg>
  );
}

export function RikuganPipelineGraphic() {
  const nodes = [
    { tag: 'SIGNAL 01 · SPATIAL', title: 'EfficientNet-V2', detail: 'Grad-CAM 6 facial zones', accent: '#3f3f46' },
    { tag: 'SIGNAL 02 · ARTIFACT', title: 'Texture & Seams', detail: 'Skin, highlights & noise', accent: '#3f3f46' },
    { tag: 'SIGNAL 03 · BIOMETRIC', title: 'rPPG Coherence', detail: 'Subtle pulse waveform', accent: '#3f3f46' },
  ];

  return (
    <div className="pipeline-box" aria-label="Weighted 3-signal forensic fusion pipeline">
      <p className="pipeline-kicker">WEIGHTED 3-SIGNAL SCORE FUSION · ZERO CLOUD UPLOAD</p>
      <div className="pipeline-row">
        {nodes.map((n) => (
          <div key={n.tag} className="pipeline-node" style={{ borderColor: n.accent }}>
            <span className="pipeline-tag" style={{ color: n.accent }}>
              {n.tag}
            </span>
            <strong className="pipeline-title">{n.title}</strong>
            <span className="pipeline-sub">{n.detail}</span>
          </div>
        ))}
        <span className="pipeline-arrow" aria-hidden="true">
          →
        </span>
        <div className="pipeline-node pipeline-output">
          <span className="pipeline-tag">FUSED OUTPUT</span>
          <strong className="pipeline-title">PDF Report</strong>
          <span className="pipeline-sub">Every threshold disclosed</span>
        </div>
      </div>
    </div>
  );
}
