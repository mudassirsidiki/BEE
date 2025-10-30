// ========================================
// 3D MODEL POSITION AUR ROTATION MANAGER - REUSABLE TEMPLATE
// ========================================
// Yeh code kisi bhi 3D model ke saath use kar sakte hain
// Sirf arrPositionModel array ko apne sections ke according adjust karna hai

// ========================================
// STEP 1: POSITIONS AUR ROTATIONS DEFINE KARO
// ========================================
// IMPORTANT POINTS:
// - 'id' EXACT wohi hona chahiye jo HTML mein section ka id hai (case-sensitive)
// - position: { x, y, z } - X: left(-)/right(+), Y: down(-)/up(+), Z: back(-)/front(+)
// - rotation: { x, y, z } - angles in radians (Math.PI = 180 degrees, 1.57 = 90 degrees)
// - Zyada sections chahiye? Bas naye objects add karo array mein

const arrPositionModel = [
  {
    id: 'banner',                              // HTML: <div id="banner" class="section">
    position: { x: 0, y: -1, z: 0 },          // Center, neeche, saamne
    rotation: { x: 0, y: 1.5, z: 0 }          // Thoda right side rotate
  },
  {
    id: 'intro',                               // HTML: <div id="intro" class="section">
    position: { x: 1, y: -1, z: -5 },         // Right side, neeche, peeche
    rotation: { x: 0.5, y: -0.5, z: 0 }      // Up aur left side rotate
  },
  {
    id: 'description',                         // HTML: <div id="description" class="section">
    position: { x: -1, y: -1, z: -5 },       // Left side, neeche, peeche
    rotation: { x: 0, y: 0.5, z: 0 }         // Right side rotate
  },
  {
    id: 'contact',                            // HTML: <div id="contact" class="section">
    position: { x: 0.8, y: -1, z: 0 },       // Thoda right, neeche, center
    rotation: { x: 0.3, y: -0.5, z: 0 }      // Up aur left rotate
  }
  // NAYA SECTION ADD KARNE KE LIYE:
  // {
  //   id: 'your-section-id',                 // HTML mein jo id hai
  //   position: { x: 0, y: 0, z: 0 },        // Experiment karke perfect position dhoondo
  //   rotation: { x: 0, y: 0, z: 0 }          // Experiment karke perfect rotation dhoondo
  // }
]

// ========================================
// STEP 2: ANIMATION TRACKING OBJECT
// ========================================
// Yeh currently running animations ko track karta hai
// IMPORTANT: Har component mein ek separate object banana hai
const currentAnimations = {
  position: null,    // Currently running position animation
  rotation: null     // Currently running rotation animation
}

// ========================================
// STEP 3: MODEL MOVE FUNCTION - YEH MAIN FUNCTION HAI
// ========================================
// Parameters:
//   - modelRef: React ref jahan 3D model stored hai (e.g., modelRef.current)
//   - arrPositions: Woh array jahan positions defined hain (upar se arrPositionModel)
//   - currentAnimations: Animation tracking object (upar se)
// Returns: Kuch nahi, directly model ko move/rotate karta hai

const modelMove = (modelRef, arrPositions, currentAnimations) => {
  // Step 1: Check karo model load hua hai ya nahi
  if (!modelRef) {
    return  // Agar model nahi hai to return (kuch mat karo)
  }

  // Step 2: HTML se sab sections ko find karo (jo class="section" hai)
  const sections = document.querySelectorAll('.section')
  let currentSection  // Currently visible section ka ID store karega

  // Step 3: Har section check karo - kaun sa screen ke upper third mein hai
  sections.forEach((section) => {
    const rect = section.getBoundingClientRect()
    // Agar section screen ke upper third mein hai, to wo current hai
    if (rect.top <= window.innerHeight / 3) {
      currentSection = section.id  // Section ka ID save karo
    }
  })

  // Step 4: Current section ke liye arrPositions mein position dhoondo
  const position_active = arrPositions.findIndex(
    (val) => val.id == currentSection
  )

  // Step 5: Agar position mila (position_active >= 0 means found)
  if (position_active >= 0) {
    const new_coordinates = arrPositions[position_active]  // Naye coordinates le lo
    const model = modelRef  // Model ka reference

    // Step 6: PEHLE SE CHALNE WALI ANIMATIONS KO STOP KARO
    // Yeh zaroori hai, nahi to animations overlap ho jayengi
    if (currentAnimations.position) {
      gsap.killTweensOf(currentAnimations.position)  // Position animation band karo
    }
    if (currentAnimations.rotation) {
      gsap.killTweensOf(currentAnimations.rotation)  // Rotation animation band karo
    }

    // Step 7: PROXY OBJECTS BANAO - GSAP ko plain objects chahiye animate karne ke liye
    // Three.js objects directly animate nahi ho sakte, isliye proxy objects banana zaroori hai
    const pos = { x: model.position.x, y: model.position.y, z: model.position.z }  // Current position copy karo
    const rot = { x: model.rotation.x, y: model.rotation.y, z: model.rotation.z }  // Current rotation copy karo

    // References store karo (baad mein cancel karne ke liye)
    currentAnimations.position = pos
    currentAnimations.rotation = rot

    // Step 8: POSITION ANIMATION - Model ko nayi jagah par move karo
    gsap.to(pos, {
      x: new_coordinates.position.x,  // Target X position
      y: new_coordinates.position.y,  // Target Y position
      z: new_coordinates.position.z,  // Target Z position
      duration: 3,                     // 3 seconds mein move karega (kam = fast, zyada = slow)
      ease: 'power1.out',              // Animation style (smooth start, slow end)
      // Easing options: 'linear', 'power1.out', 'power2.out', 'power3.out', 'back.out', 'elastic.out', etc.
      onUpdate: () => {
        // Har frame par model ki position update karo
        // Yeh callback har animation frame par chalega
        model.position.set(pos.x, pos.y, pos.z)
      }
    })

    // Step 9: ROTATION ANIMATION - Model ko rotate karo
    gsap.to(rot, {
      x: new_coordinates.rotation.x,  // Target X rotation
      y: new_coordinates.rotation.y,  // Target Y rotation
      z: new_coordinates.rotation.z,  // Target Z rotation
      duration: 3,                     // 3 seconds mein rotate karega
      ease: 'power1.out',              // Same animation style
      onUpdate: () => {
        // Har frame par model ka rotation update karo
        model.rotation.set(rot.x, rot.y, rot.z)
      }
    })
  }
}

// ========================================
// STEP 4: REACT COMPONENT MEIN USE KARNE KA TAREEQA
// ========================================
/*
// 1. React refs define karo:
const modelRef = useRef(null)  // 3D model ka reference store karega
const currentAnimations = useRef({
  position: null,
  rotation: null
})

// 2. useEffect mein model load karo:
useEffect(() => {
  // ... Three.js setup (camera, scene, renderer, lights) ...

  // Model load karo
  const loader = new GLTFLoader()
  loader.load(
    '/your-model.glb',  // Apni model file ka path
    function (gltf) {
      const model = gltf.scene
      scene.add(model)
      modelRef.current = model  // Ref mein store karo
      
      // Initial position set karo
      modelMove(modelRef.current, arrPositionModel, currentAnimations.current)
    }
  )

  // Scroll event listener
  const handleScroll = () => {
    if (modelRef.current) {
      modelMove(modelRef.current, arrPositionModel, currentAnimations.current)
    }
  }
  window.addEventListener('scroll', handleScroll)

  // Cleanup
  return () => {
    window.removeEventListener('scroll', handleScroll)
    // Animations stop karo
    if (currentAnimations.current.position) {
      gsap.killTweensOf(currentAnimations.current.position)
    }
    if (currentAnimations.current.rotation) {
      gsap.killTweensOf(currentAnimations.current.rotation)
    }
  }
}, [])
*/

// ========================================
// USEFUL TIPS AUR TRICKS
// ========================================
/*
1. PERFECT POSITION KAISE FIND KARE:
   - Pehle rough values try karo (x: 0, y: 0, z: 0)
   - Model ko dekho aur gradually adjust karo
   - X axis: + = right, - = left
   - Y axis: + = up, - = down
   - Z axis: + = front (camera ki taraf), - = back (camera se door)

2. PERFECT ROTATION KAISE FIND KARE:
   - Radians mein angles (1.57 = 90 degrees, 3.14 = 180 degrees)
   - Math.PI = 3.14159 (180 degrees)
   - X rotation: + = up rotate, - = down rotate
   - Y rotation: + = right rotate, - = left rotate
   - Z rotation: + = clockwise, - = counter-clockwise

3. ANIMATION SPEED CHANGE KARNA:
   - duration ko change karo (kam = fast, zyada = slow)
   - Example: duration: 1 = 1 second (fast), duration: 5 = 5 seconds (slow)

4. ANIMATION STYLE CHANGE KARNA:
   - ease: 'linear' = constant speed
   - ease: 'power1.out' = smooth start, slow end (recommended)
   - ease: 'power2.out' = zyada smooth
   - ease: 'back.out' = thoda bounce effect
   - GSAP documentation dekh sakte hain aur options ke liye

5. SCROLL SENSITIVITY CHANGE KARNA:
   - Line 136: if (rect.top <= window.innerHeight / 3)
   - '/3' ko '/2' karo = zyada sensitive (half screen par trigger)
   - '/4' karo = kam sensitive (quarter screen par trigger)

6. AGAR MODEL SCREEN SE BAHAR HAI:
   - Z-axis ko adjust karo (z: -10 se z: 5 tak try karo)
   - Camera position check karo (camera.position.z ko adjust karo)

7. MULTIPLE MODELS KE LIYE:
   - Har model ke liye alag ref, alag arrPositionModel, alag currentAnimations banao
   - Har modelMove() call mein sahi references pass karo
*/

export { arrPositionModel, modelMove, currentAnimations }
