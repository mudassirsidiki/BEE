// ========================================
// COPY-PASTE READY CODE - APNI NAYI WEBSITE KE LIYE
// ========================================
// Yeh code directly copy karke use kar sakte hain
// Sirf arrPositionModel array ko apne sections ke according adjust karna hai

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { gsap } from 'gsap'

function YourComponent() {
  // ========================================
  // REFS SETUP
  // ========================================
  const container3DRef = useRef(null)
  const sceneRef = useRef(null)
  const cameraRef = useRef(null)
  const rendererRef = useRef(null)
  const modelRef = useRef(null)              // Apne model ka ref (bee ki jagah)
  const mixerRef = useRef(null)
  const animationFrameIdRef = useRef(null)
  
  // Animation tracking - zaroori hai current animations ko track karne ke liye
  const currentAnimations = useRef({
    position: null,
    rotation: null
  })

  useEffect(() => {
    // ========================================
    // THREE.JS BASIC SETUP (Camera, Scene, Renderer, Lights)
    // ========================================
    const camera = new THREE.PerspectiveCamera(
      10,                              // FOV - adjust karo agar chahiye
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    )
    camera.position.z = 13             // Camera distance - adjust karo
    camera.position.y = 0
    camera.position.x = 0
    cameraRef.current = camera

    const scene = new THREE.Scene()
    sceneRef.current = scene

    const renderer = new THREE.WebGLRenderer({ alpha: true })
    renderer.setSize(window.innerWidth, window.innerHeight)
    if (container3DRef.current) {
      container3DRef.current.appendChild(renderer.domElement)
    }
    rendererRef.current = renderer

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.3)
    scene.add(ambientLight)

    const topLight = new THREE.DirectionalLight(0xffffff, 1)
    topLight.position.set(500, 500, 500)
    scene.add(topLight)

    // ========================================
    // YEH WOHI IMPORTANT PART HAI - POSITIONS AUR ROTATIONS
    // ========================================
    // IMPORTANT: 'id' EXACT wohi hona chahiye jo HTML mein section ka id hai
    // position: { x: left(-)/right(+), y: down(-)/up(+), z: back(-)/front(+) }
    // rotation: { x, y, z } - angles in radians (1.57 = 90 degrees)
    const arrPositionModel = [
      {
        id: 'banner',                              // HTML: <div id="banner" class="section">
        position: { x: 0, y: -1, z: 0 },          // Experiment karke perfect values dhoondo
        rotation: { x: 0, y: 1.5, z: 0 }
      },
      {
        id: 'intro',                               // HTML: <div id="intro" class="section">
        position: { x: 1, y: -1, z: -5 },
        rotation: { x: 0.5, y: -0.5, z: 0 }
      },
      {
        id: 'description',                         // HTML: <div id="description" class="section">
        position: { x: -1, y: -1, z: -5 },
        rotation: { x: 0, y: 0.5, z: 0 }
      },
      {
        id: 'contact',                            // HTML: <div id="contact" class="section">
        position: { x: 0.8, y: -1, z: 0 },
        rotation: { x: 0.3, y: -0.5, z: 0 }
      }
      // Agar aur sections hain to yahan add karo:
      // {
      //   id: 'your-section-id',
      //   position: { x: 0, y: 0, z: 0 },
      //   rotation: { x: 0, y: 0, z: 0 }
      // }
    ]

    // ========================================
    // MODEL MOVE FUNCTION - YEH MAIN FUNCTION HAI
    // ========================================
    const modelMove = () => {
      // Agar model load nahi hua to return
      if (!modelRef.current) {
        return
      }

      // HTML sections find karo
      const sections = document.querySelectorAll('.section')
      let currentSection

      // Har section check karo - kaun sa screen ke upper third mein hai
      sections.forEach((section) => {
        const rect = section.getBoundingClientRect()
        if (rect.top <= window.innerHeight / 3) {
          currentSection = section.id
        }
      })

      // Current section ke liye position dhoondo
      const position_active = arrPositionModel.findIndex(
        (val) => val.id == currentSection
      )

      // Agar position mila
      if (position_active >= 0) {
        const new_coordinates = arrPositionModel[position_active]
        const model = modelRef.current

        // Pehle se chalne wali animations ko stop karo
        if (currentAnimations.current.position) {
          gsap.killTweensOf(currentAnimations.current.position)
        }
        if (currentAnimations.current.rotation) {
          gsap.killTweensOf(currentAnimations.current.rotation)
        }

        // Proxy objects banao (GSAP ko plain objects chahiye)
        const pos = { x: model.position.x, y: model.position.y, z: model.position.z }
        const rot = { x: model.rotation.x, y: model.rotation.y, z: model.rotation.z }

        // References store karo
        currentAnimations.current.position = pos
        currentAnimations.current.rotation = rot

        // POSITION ANIMATION
        gsap.to(pos, {
          x: new_coordinates.position.x,
          y: new_coordinates.position.y,
          z: new_coordinates.position.z,
          duration: 3,                    // Animation speed (1 = fast, 5 = slow)
          ease: 'power1.out',             // Animation style
          onUpdate: () => {
            model.position.set(pos.x, pos.y, pos.z)
          }
        })

        // ROTATION ANIMATION
        gsap.to(rot, {
          x: new_coordinates.rotation.x,
          y: new_coordinates.rotation.y,
          z: new_coordinates.rotation.z,
          duration: 3,                    // Same duration
          ease: 'power1.out',
          onUpdate: () => {
            model.rotation.set(rot.x, rot.y, rot.z)
          }
        })
      }
    }

    // ========================================
    // MODEL LOADING - APNI MODEL FILE KA PATH DALO
    // ========================================
    const loader = new GLTFLoader()
    loader.load(
      '/your-model.glb',  // ⚠️ YAHAN APNI MODEL FILE KA PATH DALO (public folder se)
      
      // SUCCESS CALLBACK
      function (gltf) {
        const model = gltf.scene
        scene.add(model)
        modelRef.current = model

        // Optional: Built-in animation play karna (agar model mein hai)
        if (gltf.animations && gltf.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(model)
          mixer.clipAction(gltf.animations[0]).play()
          mixerRef.current = mixer
        }

        // Initial position set karo
        modelMove()
      },

      // PROGRESS (optional)
      function (xhr) {
        // console.log('Loading progress:', (xhr.loaded / xhr.total) * 100 + '%')
      },

      // ERROR (optional)
      function (error) {
        console.error('Model load error:', error)
      }
    )

    // ========================================
    // RENDER LOOP
    // ========================================
    const reRender3D = () => {
      animationFrameIdRef.current = requestAnimationFrame(reRender3D)
      renderer.render(scene, camera)

      // Animation mixer update (agar built-in animation hai)
      if (mixerRef.current) {
        mixerRef.current.update(0.02)
      }
    }
    reRender3D()

    // ========================================
    // SCROLL EVENT HANDLER
    // ========================================
    const handleScroll = () => {
      if (modelRef.current) {
        modelMove()  // Scroll par model ko move/rotate karo
      }
    }

    // ========================================
    // RESIZE EVENT HANDLER
    // ========================================
    const handleResize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight)
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
    }

    // Event listeners add karo
    window.addEventListener('scroll', handleScroll)
    window.addEventListener('resize', handleResize)

    // ========================================
    // CLEANUP - Component unmount hote waqt
    // ========================================
    return () => {
      // Model ko scene se hatao
      if (modelRef.current && sceneRef.current) {
        sceneRef.current.remove(modelRef.current)
        modelRef.current = null
      }

      // Running animations ko stop karo
      if (currentAnimations.current.position) {
        gsap.killTweensOf(currentAnimations.current.position)
      }
      if (currentAnimations.current.rotation) {
        gsap.killTweensOf(currentAnimations.current.rotation)
      }

      // Event listeners remove karo
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleResize)

      // Animation frame cancel karo
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current)
      }

      // Renderer dispose karo
      if (rendererRef.current) {
        if (container3DRef.current && rendererRef.current.domElement) {
          container3DRef.current.removeChild(rendererRef.current.domElement)
        }
        rendererRef.current.dispose()
      }
    }
  }, [])

  return (
    <>
      {/* Apni HTML content yahan */}
      <div className="section" id="banner">
        {/* Content */}
      </div>
      <div className="section" id="intro">
        {/* Content */}
      </div>
      <div className="section" id="description">
        {/* Content */}
      </div>
      <div className="section" id="contact">
        {/* Content */}
      </div>

      {/* 3D Container - Yeh zaroori hai */}
      <div id="container3D" ref={container3DRef}></div>
    </>
  )
}

export default YourComponent

// ========================================
// QUICK SETUP CHECKLIST:
// ========================================
// ✅ 1. Model file ko public folder mein rakho
// ✅ 2. Line 83: Model file ka path update karo ('/your-model.glb')
// ✅ 3. Line 38-62: arrPositionModel array mein apne sections ke IDs aur positions dalo
// ✅ 4. HTML mein har section ko 'class="section"' aur unique 'id' dena zaroori hai
// ✅ 5. Camera position (line 16) adjust karo agar chahiye
// ✅ 6. Animation duration (line 131, 143) adjust karo agar chahiye (3 = slow, 1 = fast)
// ✅ 7. Animation ease style change karo agar chahiye (power1.out, power2.out, etc.)
