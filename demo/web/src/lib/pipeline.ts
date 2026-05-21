export type PipelineStage =
  | "blender"
  | "comfyui"
  | "nim"
  | "output";

export const PIPELINE_STAGES: {
  id: PipelineStage;
  label: string;
  tool: string;
  description: string;
}[] = [
  {
    id: "blender",
    label: "Depth map",
    tool: "Blender 4.2",
    description:
      "Viewport renders a depth map from the 3D scene layout (camera, objects, environment).",
  },
  {
    id: "comfyui",
    label: "Workflow",
    tool: "ComfyUI + BlenderAI",
    description:
      "ComfyUI BlenderAI node sends depth + prompt into the generation graph.",
  },
  {
    id: "nim",
    label: "Inference",
    tool: "FLUX.1-Depth NIM",
    description:
      "NVIDIA NIM runs FLUX.1-dev depth-guided generation on RTX GPUs (Podman/WSL on Windows).",
  },
  {
    id: "output",
    label: "Result",
    tool: "Generated image",
    description: "High-quality 1024×1024 output returned to Blender and the web UI.",
  },
];

export const DEPTH_PRESETS = [
  {
    id: "village-winter",
    name: "Mountain village (winter)",
    depthUrl:
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=512&h=512&fit=crop",
    outputUrl:
      "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?w=1024&h=1024&fit=crop",
    defaultPrompt:
      "a stunning professional photo of a quaint village in the mountains in winter, snow on rooftops, warm golden hour light",
  },
  {
    id: "coastal",
    name: "Coastal harbor",
    depthUrl:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=512&h=512&fit=crop",
    outputUrl:
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1024&h=1024&fit=crop",
    defaultPrompt:
      "a cinematic photograph of a peaceful harbor at sunset, boats moored at the dock, dramatic clouds",
  },
  {
    id: "forest",
    name: "Forest path",
    depthUrl:
      "https://images.unsplash.com/photo-1448375240586-882707db888b?w=512&h=512&fit=crop",
    outputUrl:
      "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1024&h=1024&fit=crop",
    defaultPrompt:
      "an ethereal forest path with morning mist, sun rays through tall trees, photorealistic",
  },
] as const;

export type StackService = "warp" | "oz" | "vercel" | "nvidia";

export const STACK_SERVICES: {
  id: StackService;
  name: string;
  role: string;
  docs: string;
}[] = [
  {
    id: "warp",
    name: "Warp",
    role: "Agentic development environment — terminal, agents, rules, skills",
    docs: "https://docs.warp.dev/agent-platform",
  },
  {
    id: "oz",
    name: "Oz",
    role: "Cloud agent orchestration — environments, schedules, integrations",
    docs: "https://docs.warp.dev/agent-platform/cloud-agents/platform/",
  },
  {
    id: "vercel",
    name: "Vercel",
    role: "Edge deployment for this demo UI and API routes",
    docs: "https://vercel.com/docs",
  },
  {
    id: "nvidia",
    name: "NVIDIA Blueprint",
    role: "Blender + ComfyUI + FLUX NIM depth-guided generation",
    docs: "https://github.com/NVIDIA-AI-Blueprints/3d-guided-genai-rtx",
  },
];
