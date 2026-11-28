import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// WebGL backend for Three.js during rendering. "angle" works on most machines;
// use "swiftshader" (CPU) on servers without a GPU, or "vulkan"/"egl" for Linux GPUs.
Config.setChromiumOpenGlRenderer("angle");
// Three.js scenes are GPU-heavy; keep concurrency modest.
Config.setConcurrency(2);
