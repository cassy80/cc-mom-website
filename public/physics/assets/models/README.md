# 方案 B：外部高精度 `.glb` 3D 模型无缝替换说明

本目录为 `LabKit3D` 预留的高精度 3D 实体器材模型槽位（支持通过 **Tripo3D / Meshy / Hyper3D Rodin** 图生 3D 导出的 `.glb` 模型）。

## 预留槽位文件名
将对应的 `.glb` 模型文件放入本目录 `assets/models/`，并在页面引入 `GLTFLoader` 后，`LabKit3D.tryAttachExternalGLB(slotName, group)` 即可自动挂载：

- `edison_bulb.glb` — 爱迪生发光玻璃灯泡与滚花金属灯座
- `chrome_meter.glb` — 圆形镀铬玻璃罩电流/电压表
- `knife_switch.glb` — 复古黄铜刀开关
- `dc_power.glb` — 实验室直流稳压电源
- `convex_lens.glb` — 金属镜框双凸玻璃透镜
