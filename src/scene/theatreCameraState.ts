import { getProject, types } from '@theatre/core';

export const THEATRE_DURATION = 10;

interface CameraKeyframe {
  t: number;
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
  roll: number;
  dofFocus: number;
}

// 9-Act Authored Cinema Keyframes (matching the 440x440 Wintervale Valley)
const KEYFRAMES: CameraKeyframe[] = [
  // Act 1: Cathedral Stone Archway & Lantern Avenue
  { t: 0.0, pos: [0, 7.2, 64], look: [0, 8.2, 42], fov: 48, roll: 0.0, dofFocus: 0.045 },
  { t: 0.65, pos: [0, 5.2, 42], look: [0, 6.5, 16], fov: 39, roll: 0.025, dofFocus: 0.038 },
  { t: 1.15, pos: [3.5, 6.4, 26], look: [0, 7.5, 0], fov: 44, roll: -0.02, dofFocus: 0.042 },
  // Act 2: Sweeping anime orbit around Evergreen Square Christmas Celebration
  { t: 1.6, pos: [12.5, 5.4, 14], look: [0, 4.8, 0], fov: 38, roll: 0.03, dofFocus: 0.032 },
  { t: 2.0, pos: [0, 8.2, 18.5], look: [0, 8.2, 0], fov: 36, roll: 0.0, dofFocus: 0.034 },
  { t: 2.45, pos: [-12.5, 8.6, 10], look: [0, 11.8, 0], fov: 42, roll: -0.028, dofFocus: 0.036 },
  // Act 3: North Star Covered Bridge into 8-cabin Nordic Lantern Village
  { t: 2.95, pos: [-34.0, 5.8, 22.0], look: [-46, 3.6, 22], fov: 53, roll: 0.035, dofFocus: 0.03 },
  { t: 3.35, pos: [-26.5, 4.8, 3.5], look: [-28, 3.8, -2], fov: 46, roll: -0.02, dofFocus: 0.028 },
  { t: 3.7, pos: [-29.5, 4.8, -4.0], look: [-35, 4.2, -12], fov: 44, roll: 0.015, dofFocus: 0.03 },
  // Act 4: Dramatic upward tilt at Alpine Viaduct & Midnight Express Steam Train
  { t: 4.15, pos: [-39.0, 9.5, -18.0], look: [-48, 17.5, -48], fov: 42, roll: -0.032, dofFocus: 0.055 },
  { t: 4.65, pos: [-32.0, 15.5, -28.0], look: [-44, 17.5, -52], fov: 44, roll: 0.024, dofFocus: 0.052 },
  // Act 5: Mirror Lake Skating Couple -> Crystal Carousel -> Gothic Clocktower
  { t: 5.2, pos: [12.0, 4.2, 23.0], look: [28, 1.5, 12], fov: 52, roll: 0.032, dofFocus: 0.04 },
  { t: 5.75, pos: [34.0, 3.8, 22.0], look: [51, 3.8, 19], fov: 46, roll: -0.024, dofFocus: 0.038 },
  { t: 6.2, pos: [39.0, 6.8, 6.5], look: [46, 10.5, -8], fov: 44, roll: 0.02, dofFocus: 0.035 },
  // Act 6: Stone Footbridge -> Frozen Icefall Cascade
  { t: 6.65, pos: [21.5, 5.2, -11.5], look: [34, 4.5, -24], fov: 39, roll: -0.026, dofFocus: 0.038 },
  { t: 7.05, pos: [24.5, 7.2, -19.5], look: [36, 8.2, -29], fov: 38, roll: 0.014, dofFocus: 0.036 },
  // Act 7: Quiet glide into Whispering Pines & Frost Stag Clearing
  { t: 7.55, pos: [-16.0, 7.2, -26.0], look: [-32, 4.6, -38], fov: 42, roll: -0.02, dofFocus: 0.04 },
  { t: 7.95, pos: [-25.0, 5.4, -34.0], look: [-34, 4.6, -42], fov: 40, roll: 0.0, dofFocus: 0.03 },
  // Act 8: Vertical surge past Starlight Observatory into Sky Lanterns & Fireworks
  { t: 8.55, pos: [11.0, 17.5, -39.0], look: [-1, 15.6, -56], fov: 55, roll: 0.034, dofFocus: 0.048 },
  { t: 9.15, pos: [0, 29.5, -30.0], look: [0, 28.0, -68], fov: 50, roll: -0.018, dofFocus: 0.068 },
  // Act 9: Grand Finale 360° Panorama over illuminated Wintervale
  { t: 10.0, pos: [-32, 32.0, 44.0], look: [0, 6.5, -6], fov: 44, roll: 0.0, dofFocus: 0.082 }
];

function buildTrack(values: { t: number; v: number }[]) {
  return {
    type: 'BasicKeyframedTrack' as const,
    __debugName: 'track',
    keyframes: values.map((item, idx) => ({
      id: `kf_${idx}`,
      position: item.t,
      connectedRight: true,
      handles: [0.42, 0.0, 0.58, 1.0] as [number, number, number, number],
      value: item.v
    }))
  };
}

function buildTheatreProjectState() {
  const trackData: Record<string, ReturnType<typeof buildTrack>> = {
    posX: buildTrack(KEYFRAMES.map((k) => ({ t: k.t, v: k.pos[0] }))),
    posY: buildTrack(KEYFRAMES.map((k) => ({ t: k.t, v: k.pos[1] }))),
    posZ: buildTrack(KEYFRAMES.map((k) => ({ t: k.t, v: k.pos[2] }))),
    lookX: buildTrack(KEYFRAMES.map((k) => ({ t: k.t, v: k.look[0] }))),
    lookY: buildTrack(KEYFRAMES.map((k) => ({ t: k.t, v: k.look[1] }))),
    lookZ: buildTrack(KEYFRAMES.map((k) => ({ t: k.t, v: k.look[2] }))),
    fov: buildTrack(KEYFRAMES.map((k) => ({ t: k.t, v: k.fov }))),
    roll: buildTrack(KEYFRAMES.map((k) => ({ t: k.t, v: k.roll }))),
    dofFocus: buildTrack(KEYFRAMES.map((k) => ({ t: k.t, v: k.dofFocus })))
  };

  const trackIdByPropPath: Record<string, string> = {};
  Object.keys(trackData).forEach((prop) => {
    trackIdByPropPath[JSON.stringify([prop])] = prop;
  });

  return {
    sheetsById: {
      MainAct: {
        staticOverrides: {
          byObject: {}
        },
        sequence: {
          subUnitsPerUnit: 30,
          length: THEATRE_DURATION,
          type: 'PositionalSequence' as const,
          tracksByObject: {
            'Camera Rig': {
              trackIdByPropPath,
              trackData
            }
          }
        }
      }
    },
    definitionVersion: '0.4.0',
    revisionHistory: ['wintervale-v11-awwwards']
  };
}

let cachedRig: {
  sheet: ReturnType<ReturnType<typeof getProject>['sheet']>;
  cameraObj: {
    value: {
      posX: number;
      posY: number;
      posZ: number;
      lookX: number;
      lookY: number;
      lookZ: number;
      fov: number;
      roll: number;
      dofFocus: number;
    };
  };
} | null = null;

export function getTheatreCameraRig() {
  if (cachedRig) return cachedRig;
  const project = getProject('WintervaleCinema', { state: buildTheatreProjectState() });
  const sheet = project.sheet('MainAct');
  const cameraObj = sheet.object('Camera Rig', {
    posX: types.number(0),
    posY: types.number(7.2),
    posZ: types.number(64),
    lookX: types.number(0),
    lookY: types.number(8.2),
    lookZ: types.number(42),
    fov: types.number(48),
    roll: types.number(0),
    dofFocus: types.number(0.045)
  });
  cachedRig = { sheet, cameraObj };
  return cachedRig;
}
