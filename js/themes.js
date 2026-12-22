"use strict";
/* Underscore: looks for the hall. Interface colours for each look are in index.html under [data-look]. */
const THEMES = {
  hall: { name: "Concert hall", say: "Red velvet and warm wood", dots: ["#8a2a35", "#c98550", "#fff3e2"], bg: 0x2c0c13, floor: ["#c07a45", "#b87040", "#c98550", "#b56b3b", "rgba(70,25,10,.35)"], seat: 0xa8303c, hemi: [0xffe9d6, 0x5a2a20, .72], sun: [0xfff0da, .75], c: {} },
  night: { name: "Night orchestra", say: "Lights down, stars out", dots: ["#1d1d3d", "#8f9bd8", "#ffd98a"], bg: 0x08081a, floor: ["#4b3f58", "#463a53", "#51455f", "#42374e", "rgba(10,6,24,.5)"], seat: 0x34346e, hemi: [0xd2d5ff, 0x2a2348, .8], sun: [0xffe6c4, .6],
    c: { wall: 0x14142d, drapeA: 0x20204a, drapeB: 0x1a1a3c, lip: 0x1b1730, pit: 0x0d0d1f, r0: 0x5a4c6c, r1: 0x534663, r2: 0x4c405b, r3: 0x453a53, r4: 0x3e344b, ceil: 0x0c0c20, beam: 0x1c1c3e, frame: 0x05050f, podium: 0x3b2f4e, ledge: 0x8f9bd8, base: 0x17173a, terA: 0x15152f, terB: 0x121229 } },
  xmas: { name: "Christmas", say: "Trees, garlands and Santa hats", dots: ["#1b5238", "#c3222f", "#ffd35c"], bg: 0x0a1d13, floor: ["#b5713f", "#ab683a", "#be7b48", "#a36236", "rgba(70,25,10,.38)"], seat: 0xc3222f, hats: [0xc8202e, 0xffffff], hemi: [0xffeed8, 0x3a2a1c, .74], sun: [0xfff0d0, .74],
    c: { wall: 0x123f2c, drapeA: 0x1d5a3e, drapeB: 0x174c34, lip: 0x5a1a1e, pit: 0x4d1119, ceil: 0x5a1a1e, beam: 0xd9a63e, frame: 0x7a5418, podium: 0x9c2431, ledge: 0xf0bf4f, base: 0x7b1620, terA: 0x6b1520, terB: 0x5e121b } },
  snow: { name: "Snowfall", say: "Frosted pines and falling snow", dots: ["#6f98b8", "#dbe8f2", "#ffffff"], bg: 0x16304a, floor: ["#a9bccb", "#9fb3c3", "#b3c5d2", "#97acbd", "rgba(50,80,110,.4)"], seat: 0x3f78a8, hats: [0x2f6ea3, 0xffffff], hemi: [0xf2f8ff, 0x55738f, .68], sun: [0xffffff, .42],
    c: { wall: 0x44708f, drapeA: 0x6490b0, drapeB: 0x5682a3, lip: 0x56748e, pit: 0x2c4a66, r0: 0x9db1c2, r1: 0x93a9bb, r2: 0x89a0b3, r3: 0x7f97ab, r4: 0x758ea3, ceil: 0x8fb0c8, beam: 0xdbe8f2, frame: 0x23415c, podium: 0x3f6f98, ledge: 0xffffff, base: 0x4a7595, terA: 0x3a5f80, terB: 0x345675 } }
};
