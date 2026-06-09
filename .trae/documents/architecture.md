## 1. 架构设计
这是一个纯前端项目，使用 Web Audio API 进行实时音频合成与处理。

```mermaid
graph TD
    A["React UI层"] --> B["状态管理 (Zustand)"]
    A --> C["地图渲染 (SVG)"]
    B --> D["音频引擎 (Web Audio API)"]
    D --> E["振荡器/噪声生成器"]
    D --> F["滤波器 (Filter)"]
    D --> G["增益控制 (GainNode)"]
    D --> H["空间衰减计算"]
    G --> I["音频输出"]
```

## 2. 技术描述
- 前端框架：React 18 + TypeScript
- 构建工具：Vite
- 样式框架：Tailwind CSS 3
- 状态管理：Zustand
- 图标库：Lucide React
- 音频技术：原生 Web Audio API（无需额外库）
- 后端：无（纯前端项目）
- 数据库：无

## 3. 目录结构
```
src/
├── components/
│   ├── CityMap.tsx          # 城市轮廓地图主组件
│   ├── SoundMarker.tsx      # 单个声音标记点组件
│   ├── ListenerIcon.tsx     # 听者位置图标组件
│   ├── ControlPanel.tsx     # 控制面板组件
│   ├── SoundCard.tsx        # 声源卡片组件
│   └── VolumeSlider.tsx     # 音量滑块组件
├── hooks/
│   ├── useAudioEngine.ts    # Web Audio引擎核心hook
│   └── useDistance.ts       # 距离计算hook
├── data/
│   └── soundSources.ts      # 声音源数据配置
├── types/
│   └── index.ts             # 类型定义
├── utils/
│   └── audio.ts             # 音频工具函数
├── store/
│   └── useSoundStore.ts     # Zustand状态管理
├── App.tsx
├── main.tsx
└── index.css
```

## 4. 类型定义
```typescript
interface SoundSource {
  id: string;
  name: string;
  description: string;
  x: number;           // 在地图上的x坐标 (0-100百分比)
  y: number;           // 在地图上的y坐标 (0-100百分比)
  color: string;       // 标记点颜色
  icon: string;        // 图标名称
  type: 'nature' | 'urban' | 'traffic' | 'market';
  soundConfig: SoundConfig;
}

interface SoundConfig {
  waveform?: OscillatorType;
  baseFrequency: number;
  modulationType?: 'sine' | 'noise' | 'pulse';
  attack: number;
  release: number;
  filterFrequency?: number;
  filterQ?: number;
  useNoise?: boolean;
}

interface ListenerPosition {
  x: number;
  y: number;
}

interface SoundState {
  isPlaying: boolean;
  volume: number;       // 用户设置的基础音量 0-1
  currentGain: number;  // 经过距离衰减后的实际音量
}
```

## 5. 音频引擎设计

### 5.1 声音类型模拟方案
使用 Web Audio API 原生合成器模拟各种环境音：
- **风铃声**：多个高频正弦波振荡器叠加，带有随机触发的包络
- **鸟鸣**：频率调制的正弦波，带有快速的音高变化
- **菜市场喧闹**：滤波后的粉红噪声 + 随机振幅调制
- **交通声**：低频带通滤波噪声 + 偶尔的喇叭声脉冲
- **雨声**：白噪声通过低通滤波器，轻微振幅波动
- **咖啡館**：中频噪声 + 随机的杯碟碰撞声

### 5.2 距离衰减算法
使用反平方定律的简化版本：
```
distance = sqrt((x2-x1)² + (y2-y1)²)
normalizedDistance = distance / maxDistance
gain = baseVolume * (1 / (1 + normalizedDistance * rolloffFactor))
```
其中 `rolloffFactor` 控制衰减速度，默认值为 2。

### 5.3 混音架构
每个声源独立连接到自己的 GainNode，所有 GainNode 汇聚到主 MasterGainNode，最终输出到 AudioContext.destination。

## 6. 路由定义
| 路由 | 用途 |
|------|------|
| / | 主应用页面（唯一页面） |
