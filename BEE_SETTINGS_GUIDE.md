# 🐝 3D Bee Animation Settings Guide

## 📍 Main Settings Location (App.jsx)

### 1. **Camera Settings** (Line ~29-35)
```javascript
const camera = new THREE.PerspectiveCamera(
  10,                              // FOV - Field of View (smaller = zoomed in)
  window.innerWidth / window.innerHeight,
  0.1,
  1000
)
camera.position.z = 13            // Camera distance (higher = farther away)
camera.position.y = 0              // Camera height
camera.position.x = 0              // Camera left/right
```

**Adjust these for different views:**
- `FOV`: 10 (zoomed) to 75 (wide angle)
- `position.z`: 8 (close) to 20 (far)
- `position.y`: -5 (below) to 5 (above)

---

### 2. **Bee Positions for Each Section** (Line ~60-81)
```javascript
const arrPositionModel = [
  {
    id: 'banner',                  // Must match HTML section id
    position: { x: 0, y: -1, z: 0 },     // Where bee will move
    rotation: { x: 0, y: 1.5, z: 0 }    // How bee will rotate
  },
  // ... more sections
]
```

**How to customize:**
- **position.x**: Left (-) to Right (+)
- **position.y**: Down (-) to Up (+)
- **position.z**: Back (-) to Front (+)
- **rotation.x/y/z**: Rotation angles in radians

**Example positions:**
```javascript
// Center, slightly below
position: { x: 0, y: -1, z: 0 }

// Right side, far back
position: { x: 5, y: 0, z: -10 }

// Left side, higher up
position: { x: -3, y: 2, z: -5 }
```

---

### 3. **Animation Speed** (Line ~129-146)
```javascript
gsap.to(pos, {
  duration: 3,           // Animation time in seconds (2 = fast, 5 = slow)
  ease: 'power1.out'     // Animation style
})
```

**Speed options:**
- `duration: 1` = Very fast
- `duration: 3` = Medium (current)
- `duration: 5` = Slow and smooth

**Ease options:**
- `'power1.out'` = Smooth start, slow end
- `'power2.out'` = More dramatic
- `'power3.out'` = Very dramatic
- `'linear'` = Constant speed

---

### 4. **Model File Path** (Line ~157)
```javascript
loader.load(
  '/demon_bee_full_texture.glb',  // Change this for different model
  // ...
)
```

**To use different model:**
1. Put your `.glb` file in `public/` folder
2. Change path: `'/your-model-name.glb'`

---

### 5. **Scroll Detection** (Line ~99)
```javascript
if (rect.top <= window.innerHeight / 3) {
  currentSection = section.id
}
```

**Adjust scroll trigger:**
- `/ 3` = Triggers when section is 1/3 down screen
- `/ 2` = Triggers at middle of screen
- `/ 4` = Triggers earlier (1/4 down)

---

## 🎯 Quick Setup for New Project

### Step 1: Replace Model
1. Put your `.glb` file in `public/` folder
2. Update path in `loader.load('/your-model.glb', ...)`

### Step 2: Update Section IDs
Make sure HTML sections have matching IDs:
```html
<div className="section" id="banner">     <!-- Must match arrPositionModel -->
<div className="section" id="intro">
<div className="section" id="description">
<div className="section" id="contact">
```

### Step 3: Adjust Positions
Edit `arrPositionModel` array:
```javascript
{
  id: 'your-section-id',           // Must match HTML id
  position: { x: 0, y: -1, z: 0 },  // Where model moves
  rotation: { x: 0, y: 1.5, z: 0 }  // How model rotates
}
```

### Step 4: Adjust Camera (if needed)
Change camera position for different views:
```javascript
camera.position.z = 13  // Distance (8-20 works well)
camera.fov = 10         // Zoom level (10-75)
```

---

## 💡 Tips

1. **Model too small/large?** 
   - Adjust `camera.position.z` (higher = farther = smaller)
   - Or scale model: `bee.scale.set(2, 2, 2)` after loading

2. **Animation too fast/slow?**
   - Change `duration: 3` to your preference

3. **Bee not in right position?**
   - Tweak `position` values (x, y, z) in `arrPositionModel`

4. **Rotation looks wrong?**
   - Adjust `rotation` values (x, y, z) in `arrPositionModel`
   - Values are in radians (1.5 ≈ 86 degrees)

---

## 📝 Example: Custom Setup

```javascript
// For a new project with 2 sections
const arrPositionModel = [
  {
    id: 'hero',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 }
  },
  {
    id: 'about',
    position: { x: 2, y: -1, z: -3 },
    rotation: { x: 0.3, y: -1, z: 0 }
  }
]
```

Yeh 4 main settings hain jo aap ko customize karni hongi naye project ke liye! 🚀

