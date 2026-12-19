export default function PantryIllustration() {
  return (
    <svg className="pantry-art" viewBox="0 0 440 230" aria-hidden="true">
      <defs>
        <pattern id="art-dots" width="13" height="13" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#8fac92" opacity=".45" />
        </pattern>
      </defs>
      <rect x="40" y="13" width="371" height="188" rx="90" fill="url(#art-dots)" opacity=".7" />
      <ellipse cx="231" cy="207" rx="164" ry="12" fill="#a6bea5" opacity=".55" />
      <g stroke="#325741" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <g transform="rotate(-13 143 93)">
          <path d="M120 124c4-25 8-51 17-70l22 3c-1 25-8 49-19 73z" fill="#7eaa61" />
          <path d="M120 75c-17-3-20-22-7-31 0-14 17-23 29-15 12-11 29-3 30 10 17 5 19 25 5 34-9 13-22 14-34 8-9 6-18 4-23-6z" fill="#5c9259" />
          <path d="M119 54c5 7 12 11 19 11m15-19c-5 6-8 12-9 19m24-8c-5 6-12 10-19 12" fill="none" stroke="#3f7448" />
        </g>
        <g transform="rotate(23 299 86)">
          <path d="M286 127c-12-21-12-54-6-80 4-19 15-34 27-34 15 2 19 17 14 39-5 26-15 55-26 75z" fill="#e8b36d" />
          <path d="m288 43 18 6m-23 9 19 6m-22 9 17 5m-17 10 13 4" stroke="#b57b44" />
        </g>
        <g transform="rotate(11 218 98)">
          <path d="M213 79c-5-14-3-26 2-37 6 8 9 17 8 30 4-16 12-24 23-29-1 13-9 24-24 36 12-8 23-8 32-4-9 10-21 14-37 10z" fill="#669457" />
          <path d="M201 83c8-11 22-10 32-3 9 6 9 17 4 27l-25 41c-4 6-7 4-7-3l-7-45c-1-7 0-12 3-17z" fill="#df8754" />
          <path d="m201 95 13 3m9-12 12 3m-29 23 11 3m1 13 7 1" stroke="#b7643e" />
        </g>
        <g>
          <path d="M121 104c-15-9-35 0-38 17-4 20 9 33 27 35 19 1 33-12 33-29 0-14-9-22-22-23z" fill="#d66e52" />
          <path d="M111 107c-5-8-11-10-17-10 3 7 9 11 16 13-8-1-15 1-20 6 8 3 15 1 21-4 5 6 12 9 20 8-4-7-10-11-17-13 6-4 9-9 9-15-7 3-11 8-12 15z" fill="#648552" />
          <path d="M92 125c1-6 4-10 8-12" stroke="#f0a387" />
        </g>
        <g>
          <path d="M261 102c-14-9-33-1-36 16-4 19 9 33 27 35 19 2 32-12 32-28 0-13-10-23-23-23z" fill="#e08759" />
          <path d="M252 105c-6-8-12-10-19-10 3 7 9 12 17 14-8 0-14 2-19 7 8 2 15 0 21-5 5 6 12 9 19 8-3-7-9-11-17-13 5-4 8-8 8-14-6 3-9 7-10 13z" fill="#648552" />
        </g>
        <path d="M72 143h296l-12 51-15 10H97l-15-10z" fill="#c28a57" />
        <path d="M76 151h287l-3 13H79zM82 175h274l-3 13H85z" fill="#d8a674" />
        <path d="M94 145v55m249-55v55" stroke="#785a3d" strokeWidth="7" />
        <path d="M69 139h302v12H69z" fill="#e1b27d" />
        <path d="M121 157h38m15 0h18m47 24h49m-166 0h28m148-24h32" stroke="#a67145" strokeWidth="1.5" />
        <g fill="#785a3d" stroke="none">
          <circle cx="94" cy="157" r="2" /><circle cx="94" cy="181" r="2" />
          <circle cx="343" cy="157" r="2" /><circle cx="343" cy="181" r="2" />
        </g>
      </g>
      <g stroke="#739377" strokeWidth="2" strokeLinecap="round" fill="none">
        <path d="M56 69v14m-7-7h14m307-31v16m-8-8h16m14 48v10m-5-5h10" />
      </g>
    </svg>
  );
}
