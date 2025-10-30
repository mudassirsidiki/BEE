# 3D Model Position Aur Rotation Setup Guide

## Kaise Use Karen Is Code Ko?

### Step 1: Model File Setup
1. Apni 3D model file (`.glb` ya `.gltf`) ko `public` folder mein rakh do
2. Example: `public/my-model.glb`

### Step 2: HTML Sections Setup
1. Har section ko `class="section"` aur unique `id` dena zaroori hai
2. Example:
```html
<div className="section" id="banner">...</div>
<div className="section" id="intro">...</div>
<div className="section" id="description">...</div>
```

### Step 3: Code Mein Integration

#### 3.1 - Refs Setup (Component ke bahar ya upar)
```jsx
const modelRef = useRef(null)
const currentAnimations = useRef({
  position: null,
  rotation: null
})
```

#### 3.2 - Positions Define Karo (useEffect ke andar)
```jsx
const arrPositionModel = [
  {
    id: 'banner',                    // HTML section ka exact id
    position: { x: 0, y: -1, z: 0 }, // Model kahan hoga
    rotation: { x: 0, y: 1.5, z: 0 } // Model kaise rotate hoga
  },
  // Aur sections...
]
```

#### 3.3 - Model Load Karo
```jsx
const loader = new GLTFLoader()
loader.load(
  '/my-model.glb',  // Apni file ka path
  function (gltf) {
    const model = gltf.scene
    scene.add(model)
    modelRef.current = model
    
    // Initial position set karo
    modelMove(modelRef.current, arrPositionModel, currentAnimations.current)
  }
)
```

#### 3.4 - Scroll Event Listener
```jsx
const handleScroll = () => {
  if (modelRef.current) {
    modelMove(modelRef.current, arrPositionModel, currentAnimations.current)
  }
}
window.addEventListener('scroll', handleScroll)
```

#### 3.5 - Cleanup
```jsx
return () => {
  window.removeEventListener('scroll', handleScroll)
  
  // Running animations ko stop karo
  if (currentAnimations.current.position) {
    gsap.killTweensOf(currentAnimations.current.position)
  }
  if (currentAnimations.current.rotation) {
    gsap.killTweensOf(currentAnimations.current.rotation)
  }
}
```

## Position Values Explained

### X-Axis (Left/Right)
- **Negative (-)**: Left side
- **Positive (+)**: Right side
- **Example**: `x: -2` = model left side par, `x: 2` = right side par

### Y-Axis (Up/Down)
- **Negative (-)**: Neeche
- **Positive (+)**: Upar
- **Example**: `y: -1` = model neeche, `y: 1` = model upar

### Z-Axis (Front/Back - Camera se distance)
- **Negative (-)**: Camera se door (peeche)
- **Positive (+)**: Camera ke paas (saamne)
- **Example**: `z: -5` = model door hai, `z: 0` = model saamne hai

## Rotation Values Explained

Angles **radians** mein hote hain:
- `Math.PI` = 180 degrees
- `Math.PI / 2` = 90 degrees = `1.57`
- `Math.PI / 4` = 45 degrees = `0.79`

### X Rotation (Pitch - Up/Down tilt)
- **Positive**: Up ki taraf rotate
- **Negative**: Down ki taraf rotate

### Y Rotation (Yaw - Left/Right turn)
- **Positive**: Right side rotate
- **Negative**: Left side rotate

### Z Rotation (Roll - Sideways tilt)
- **Positive**: Clockwise
- **Negative**: Counter-clockwise

## Animation Settings

### Duration (Animation ki lambai)
```jsx
duration: 3  // 3 seconds (fast = 1, slow = 5)
```

### Easing (Animation style)
```jsx
ease: 'power1.out'     // Smooth start, slow end (recommended)
ease: 'linear'         // Constant speed
ease: 'power2.out'     // Zyada smooth
ease: 'back.out'       // Thoda bounce effect
```

### Scroll Sensitivity
```jsx
if (rect.top <= window.innerHeight / 3)  // Upper third mein
if (rect.top <= window.innerHeight / 2)  // Upper half mein (zyada sensitive)
```

## Troubleshooting

### Model Dikhai Nahi De Raha
1. Z-axis check karo (model bahut door ya paas ho sakta hai)
2. Camera position check karo
3. Model ki size check karo (scale property se adjust karo)

### Model Move Nahi Ho Raha
1. Check karo `modelRef.current` null to nahi hai
2. Check karo section IDs exact match kar rahe hain
3. Console mein check karo `modelMove()` call ho raha hai ya nahi
4. Check karo GSAP properly imported hai

### Animation Jumpy Lag Raha Hai
1. Duration ko thoda zyada karo (3 se 4 ya 5)
2. Easing ko `power2.out` ya `power3.out` karo
3. Check karo pehli animations properly stop ho rahi hain

## Quick Reference

```jsx
// Basic setup
const arrPositionModel = [
  { id: 'section1', position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
  { id: 'section2', position: { x: 1, y: -1, z: -5 }, rotation: { x: 0, y: 1.5, z: 0 } }
]

// Use in scroll handler
modelMove(modelRef.current, arrPositionModel, currentAnimations.current)
```

## Complete Example

Check karo `MODEL_POSITION_ROTATION_TEMPLATE.js` file mein complete reusable code hai!
