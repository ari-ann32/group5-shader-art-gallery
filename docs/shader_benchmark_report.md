Markdown
# 10-Shader Frame-Time Benchmark Report

Tested on the laptop's built-in **144 Hz panel** (VSync ceiling ~6.94 ms, with minor jitter up to 7.01 ms). Each value is the arithmetic mean of 3 sequential frame-time readings (ms) per resolution.

| # | Shader | 360p Avg (ms) | 720p Avg (ms) | 1080p Avg (ms) | Notes |
| :--- | :--- | :---: | :---: | :---: | :--- |
| 1 | Flat Shading | 6.93 | 6.94 | 6.97 | 144 Hz VSync ceiling (jitter 6.92–7.00 ms) |
| 2 | Gouraud Shading | 6.93 | 6.93 | 6.97 | 144 Hz VSync ceiling |
| 3 | Phong Shading | 6.96 | 6.97 | 6.97 | 144 Hz VSync ceiling |
| 4 | Toon Shading | 6.93 | 6.93 | 6.99 | 144 Hz VSync ceiling |
| 5 | Outline Shading | 6.94 | 6.95 | 7.00 | 144 Hz VSync ceiling |
| 6 | Normal View | 6.93 | 6.93 | 7.01 | 144 Hz VSync ceiling |
| 7 | Hatching | 6.95 | 6.98 | 6.99 | 144 Hz VSync ceiling |
| 8 | X-Ray | 6.96 | 6.98 | 6.98 | 144 Hz VSync ceiling |
| 9 | Kente Pattern | 6.93 | 6.96 | 7.00 | 144 Hz VSync ceiling |
| 10 | Fresnel Rim | 6.93 | 6.98 | 6.99 | 144 Hz VSync ceiling |

## Analysis
All 10 shaders sit right on the 144 Hz VSync ceiling (~6.93–7.01 ms) across 360p, 720p, and 1080p. There is only a minor ~0.04–0.08 ms drift from 360p to 1080p due to normal frame-pacing jitter and the higher pixel fill load.

## CSV Data
```csv
shader_id,shader,res_360p_ms,res_720p_ms,res_1080p_ms,notes
1,Flat Shading,6.93,6.94,6.97,144 Hz VSync ceiling (jitter 6.92-7.00 ms)
2,Gouraud Shading,6.93,6.93,6.97,144 Hz VSync ceiling
3,Phong Shading,6.96,6.97,6.97,144 Hz VSync ceiling
4,Toon Shading,6.93,6.93,6.99,144 Hz VSync ceiling
5,Outline Shading,6.94,6.95,7.00,144 Hz VSync ceiling
6,Normal View,6.93,6.93,7.01,144 Hz VSync ceiling
7,Hatching,6.95,6.98,6.99,144 Hz VSync ceiling
8,X-Ray,6.96,6.98,6.98,144 Hz VSync ceiling
