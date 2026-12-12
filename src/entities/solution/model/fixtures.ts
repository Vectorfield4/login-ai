import { agenticSystems } from "./fixtures/agentic-systems";
import { aiTraining } from "./fixtures/ai-training";
import { appDevelopmentSystems } from "./fixtures/app-development-systems";
import { computerVision } from "./fixtures/computer-vision";
import { contentGeneration } from "./fixtures/content-generation";
import { customerExperience } from "./fixtures/customer-experience";
import { defectDetection } from "./fixtures/defect-detection";
import { interior3dVisualization } from "./fixtures/interior-3d-visualization";
import { manufacturers } from "./fixtures/manufacturers";
import { medicalClinics } from "./fixtures/medical-clinics";
import { peopleOperations } from "./fixtures/people-operations";
import { realEstate } from "./fixtures/real-estate";
import { reputationManagement } from "./fixtures/reputation-management";
import type { Solution } from "./solutions";

/**
 * Single source of truth for solutions. Assembled from per-item files in
 * `./fixtures/`. Content is read synchronously (SSG, no backend).
 */
export const solutions: Solution[] = [
  agenticSystems,
  aiTraining,
  computerVision,
  defectDetection,
  interior3dVisualization,
  customerExperience,
  contentGeneration,
  appDevelopmentSystems,
  medicalClinics,
  manufacturers,
  realEstate,
  reputationManagement,
  peopleOperations,
];
