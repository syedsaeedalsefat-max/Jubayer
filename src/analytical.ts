export type MaterialId = 'structural_steel' | 'stainless_steel' | 'aluminium';

export interface MaterialSpec {
  id: MaterialId;
  name: string;
  sigma_y: number; // Yield strength (MPa)
  E_GPa: number;   // Young's modulus (GPa)
  rho: number;     // Density (kg/m^3)
}

export const MATERIALS: Record<MaterialId, MaterialSpec> = {
  structural_steel: {
    id: 'structural_steel',
    name: 'Structural Steel',
    sigma_y: 250,
    E_GPa: 200,
    rho: 7850,
  },
  stainless_steel: {
    id: 'stainless_steel',
    name: 'Stainless Steel',
    sigma_y: 215,
    E_GPa: 193,
    rho: 8000,
  },
  aluminium: {
    id: 'aluminium',
    name: 'Aluminium',
    sigma_y: 95,
    E_GPa: 69,
    rho: 2700,
  },
};

export const BRACKET_CONSTANTS = {
  WIDTH_B_MM: 120,
  HORIZONTAL_PROJ_MM: 200,
  VERTICAL_HEIGHT_MM: 150,
  GUSSET_SPAN_REDUCTION_MM: 60,
  LOAD_PATCH_LENGTH_MM: 50,
  ASSIGNED_LOAD_N: 1000,
  TARGET_FOS_MIN: 2.0,
  TARGET_DELTA_MAX_MM: 1.0,
  NOMINAL_PRESSURE_BAR: 3.5,
} as const;

export interface BracketInputs {
  loadN: number;
  thicknessMm: number;
  materialId: MaterialId;
  hasGusset: boolean;
}

export interface BracketResults {
  b: number;
  L: number;
  M: number;          // N·mm
  I: number;          // mm^4
  sigma_bend: number; // MPa
  tau: number;        // MPa
  sigma_vm: number;   // MPa
  delta: number;      // mm
  FoS: number;
  mass: number;       // kg
  fosPass: boolean;
  deltaPass: boolean;
  isSafe: boolean;
  material: MaterialSpec;
}

/**
 * Computes analytical beam-bending, shear, von Mises stress, tip deflection,
 * factor of safety, and bracket mass for the DME49A HT Pump Support Bracket.
 */
export function calculateBracketMetrics(inputs: BracketInputs): BracketResults {
  const material = MATERIALS[inputs.materialId];
  const b = BRACKET_CONSTANTS.WIDTH_B_MM;
  const L = inputs.hasGusset
    ? BRACKET_CONSTANTS.HORIZONTAL_PROJ_MM - BRACKET_CONSTANTS.GUSSET_SPAN_REDUCTION_MM
    : BRACKET_CONSTANTS.HORIZONTAL_PROJ_MM;

  const P = Math.max(0, inputs.loadN);
  const t = Math.max(1, inputs.thicknessMm);

  const M = P * L;
  const I = (b * Math.pow(t, 3)) / 12;
  const sigma_bend = (M * (t / 2)) / I;
  const tau = (1.5 * P) / (b * t);
  const sigma_vm = Math.sqrt(Math.pow(sigma_bend, 2) + 3 * Math.pow(tau, 2));

  const E_MPa = material.E_GPa * 1000;
  const delta = (P * Math.pow(L, 3)) / (3 * E_MPa * I);

  const FoS = sigma_vm > 1e-6 ? material.sigma_y / sigma_vm : 99.99;

  // Continuous L-bracket solid volume (avoiding double-counting the corner overlap)
  const lBracketVolMm3 =
    (BRACKET_CONSTANTS.VERTICAL_HEIGHT_MM + BRACKET_CONSTANTS.HORIZONTAL_PROJ_MM - t) * b * t;
  // Two side triangular gusset ribs (60 x 60 x t mm) when gusset reinforcement is active
  const gussetVolMm3 = inputs.hasGusset ? 0.5 * 60 * 60 * t : 0;
  const totalVolM3 = (lBracketVolMm3 + gussetVolMm3) * 1e-9;
  const mass = material.rho * totalVolM3;

  const fosPass = FoS >= BRACKET_CONSTANTS.TARGET_FOS_MIN;
  const deltaPass = delta <= BRACKET_CONSTANTS.TARGET_DELTA_MAX_MM;
  const isSafe = fosPass && deltaPass;

  return {
    b,
    L,
    M,
    I,
    sigma_bend,
    tau,
    sigma_vm,
    delta,
    FoS,
    mass,
    fosPass,
    deltaPass,
    isSafe,
    material,
  };
}
