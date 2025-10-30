import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import gsap from 'gsap'
import './App.css'

// GSAP ko configure karna - yeh animation library ko setup karta hai
if (typeof gsap.registerPlugin === 'function') {
  try {
    gsap.config({ nullTargetWarn: false })
  } catch (e) {
    console.log('GSAP config set')
  }
}

function App() {
  // React refs - yeh variables Three.js ki objects ko store karte hain
  const container3DRef = useRef(null)      // HTML container jahan 3D render hoga
  const sceneRef = useRef(null)            // 3D scene ka reference
  const cameraRef = useRef(null)           // Camera ka reference (kis angle se dekhenge)
  const rendererRef = useRef(null)         // Renderer ka reference (screen par draw karta hai)
  const beeRef = useRef(null)              // Bee 3D model ka reference
  const mixerRef = useRef(null)            // Animation mixer (model ki built-in animation ke liye)
  const animationFrameIdRef = useRef(null) // Animation frame ka ID (cleanup ke liye)
  const scrollTimeoutRef = useRef(null)    // Scroll event ke timeout ka reference

  useEffect(() => {
    // ========================================
    // CAMERA SETUP - Yeh dekhta hai ke 3D model kis angle se dikhega
    // ========================================
    const camera = new THREE.PerspectiveCamera(
      10,                              // FOV (Field of View) - 10 = zoomed in, 75 = wide angle
      window.innerWidth / window.innerHeight,  // Screen ratio maintain karta hai
      0.1,                             // Minimum distance (camera se kitna paas)
      1000                             // Maximum distance (camera se kitna door)
    )
    camera.position.z = 13            // Camera ki distance - 13 = perfect, kam = close, zyada = far
    camera.position.y = 0              // Camera ki height - 0 = center, + = up, - = down
    camera.position.x = 0              // Camera ki left/right position - 0 = center
    cameraRef.current = camera

    // ========================================
    // SCENE SETUP - Yeh wo jagah hai jahan sab 3D objects rakhte hain
    // ========================================
    const scene = new THREE.Scene()
    sceneRef.current = scene

    // ========================================
    // RENDERER SETUP - Yeh screen par 3D ko draw karta hai
    // ========================================
    const renderer = new THREE.WebGLRenderer({ alpha: true })  // alpha: true = transparent background
    renderer.setSize(window.innerWidth, window.innerHeight)    // Full screen size
    if (container3DRef.current) {
      container3DRef.current.appendChild(renderer.domElement)  // Canvas ko HTML mein add karta hai
    }
    rendererRef.current = renderer

    // ========================================
    // LIGHTS SETUP - Bee ko chamakne ke liye light chahiye
    // ========================================
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.3)  // General light (har jagah)
    scene.add(ambientLight)

    const topLight = new THREE.DirectionalLight(0xffffff, 1)    // Directional light (upar se)
    topLight.position.set(500, 500, 500)                        // Light ki position
    scene.add(topLight)

    // ========================================
    // BEE POSITIONS - Har section ke liye bee kahan aur kaise hoga
    // ========================================
    // IMPORTANT: 'id' exact HTML section id se match hona chahiye!
    // position: { x: left(-)/right(+), y: down(-)/up(+), z: back(-)/front(+) }
    // rotation: { x, y, z } - angles in radians (1.57 = 90 degrees)
    const arrPositionModel = [
      {
        id: 'banner',                              // HTML mein <div id="banner"> hona chahiye
        position: { x: 0, y: -1, z: 0 },          // Center, neeche, saamne
        rotation: { x: 0, y: 1.5, z: 0 }         // Thoda right side rotate
      },
      {
        id: 'intro',                               // HTML mein <div id="intro"> hona chahiye
        position: { x: 1, y: -1, z: -5 },        // Right side, neeche, peeche
        rotation: { x: 0.5, y: -0.5, z: 0 }      // Up aur left side rotate
      },
      {
        id: 'description',                        // HTML mein <div id="description"> hona chahiye
        position: { x: -1, y: -1, z: -5 },       // Left side, neeche, peeche
        rotation: { x: 0, y: 0.5, z: 0 }        // Right side rotate
      },
      {
        id: 'contact',                            // HTML mein <div id="contact"> hona chahiye
        position: { x: 0.8, y: -1, z: 0 },      // Thoda right, neeche, center
        rotation: { x: 0.3, y: -0.5, z: 0 }     // Up aur left rotate
      }
    ]

    // ========================================
    // ANIMATION TRACKING - Currently running animations ko track karta hai
    // ========================================
    const currentAnimations = {
      position: null,    // Currently running position animation
      rotation: null      // Currently running rotation animation
    }
    
    // ========================================
    // MODELMOVE FUNCTION - Yeh function scroll par bee ko move aur rotate karta hai
    // ========================================
    const modelMove = () => {
      // Agar bee load nahi hua to return (kuch mat karo)
      if (!beeRef.current) {
        return
      }
      
      // HTML se sab sections ko find karo (jo class="section" hai)
      const sections = document.querySelectorAll('.section')
      let currentSection  // Currently visible section ka ID store karega
      
      // Har section check karo - kaun sa screen ke upper third mein hai
      sections.forEach((section) => {
        const rect = section.getBoundingClientRect()
        // Agar section screen ke upper third mein hai, to wo current hai
        if (rect.top <= window.innerHeight / 3) {
          currentSection = section.id  // Section ka ID save karo
        }
      })
      
      // Current section ke liye arrPositionModel mein position dhoondo
      const position_active = arrPositionModel.findIndex(
        (val) => val.id == currentSection
      )
      
      // Agar position mila (position_active >= 0 means found)
      if (position_active >= 0) {
        const new_coordinates = arrPositionModel[position_active]  // Naye coordinates le lo
        const bee = beeRef.current  // Bee model ka reference
        
        // ========================================
        // PEHLE SE CHALNE WALI ANIMATIONS KO STOP KARO
        // ========================================
        if (currentAnimations.position) {
          gsap.killTweensOf(currentAnimations.position)  // Position animation band karo
        }
        if (currentAnimations.rotation) {
          gsap.killTweensOf(currentAnimations.rotation)  // Rotation animation band karo
        }
        
        // ========================================
        // PROXY OBJECTS BANAO - GSAP ko plain objects chahiye animate karne ke liye
        // ========================================
        const pos = { x: bee.position.x, y: bee.position.y, z: bee.position.z }  // Current position copy karo
        const rot = { x: bee.rotation.x, y: bee.rotation.y, z: bee.rotation.z }  // Current rotation copy karo
        
        // References store karo (baad mein cancel karne ke liye)
        currentAnimations.position = pos
        currentAnimations.rotation = rot
        
        // ========================================
        // POSITION ANIMATION - Bee ko nayi jagah par move karo
        // ========================================
        gsap.to(pos, {
          x: new_coordinates.position.x,  // Target X position
          y: new_coordinates.position.y,  // Target Y position
          z: new_coordinates.position.z,  // Target Z position
          duration: 3,                     // 3 seconds mein move karega (kam = fast, zyada = slow)
          ease: 'power1.out',              // Animation style (smooth start, slow end)
          onUpdate: () => {
            // Har frame par bee ki position update karo
            bee.position.set(pos.x, pos.y, pos.z)
          }
        })
        
        // ========================================
        // ROTATION ANIMATION - Bee ko rotate karo
        // ========================================
        gsap.to(rot, {
          x: new_coordinates.rotation.x,  // Target X rotation
          y: new_coordinates.rotation.y,  // Target Y rotation
          z: new_coordinates.rotation.z,  // Target Z rotation
          duration: 3,                     // 3 seconds mein rotate karega
          ease: 'power1.out',              // Same animation style
          onUpdate: () => {
            // Har frame par bee ka rotation update karo
            bee.rotation.set(rot.x, rot.y, rot.z)
          }
        })
      }
    }

    // ========================================
    // MODEL LOADING - Bee ka 3D model load karo
    // ========================================
    const loader = new GLTFLoader()  // GLB/GLTF files load karne ke liye loader
    loader.load(
      '/demon_bee_full_texture.glb',  // Model file ka path (public folder mein hona chahiye)
      
      // SUCCESS CALLBACK - Jab model load ho jaye
      function (gltf) {
        const bee = gltf.scene        // Loaded 3D model ko bee variable mein store karo
        scene.add(bee)                // Bee ko scene mein add karo (ab visible hoga)
        beeRef.current = bee          // React ref mein store karo (baad mein use ke liye)

        // ========================================
        // ANIMATION MIXER - Model ki built-in animation ko play karo (agar hai)
        // ========================================
        const mixer = new THREE.AnimationMixer(bee)              // Mixer banao
        mixer.clipAction(gltf.animations[0]).play()              // Pehli animation play karo
        mixerRef.current = mixer                                  // Ref mein store karo
        
        // ========================================
        // INITIAL POSITION - Model load hote hi bee ko sahi jagah set karo
        // ========================================
        modelMove()  // Bee ko current section ke according position par move karo
      },
      
      // PROGRESS CALLBACK - Loading progress (abhi use nahi kar rahe)
      function (xhr) {},
      
      // ERROR CALLBACK - Agar load fail ho to (abhi use nahi kar rahe)
      function (error) {}
    )

    // ========================================
    // RENDER LOOP - Har frame par scene ko screen par draw karta hai
    // ========================================
    const reRender3D = () => {
      animationFrameIdRef.current = requestAnimationFrame(reRender3D)  // Next frame ke liye request
      renderer.render(scene, camera)                                   // Scene ko camera ke through render karo
      
      // Agar animation mixer hai to usko update karo (model ki built-in animation ke liye)
      if (mixerRef.current) {
        mixerRef.current.update(0.02)  // 0.02 seconds ka time delta
      }
    }
    reRender3D()  // Loop start karo

    // ========================================
    // SCROLL EVENT HANDLER - Jab user scroll kare to bee move karo
    // ========================================
    const handleScroll = () => {
      // Agar bee load ho gaya hai to modelMove function ko call karo
      if (beeRef.current) {
        modelMove()  // Bee ko nayi position par move karo based on current section
      }
    }

    // ========================================
    // RESIZE EVENT HANDLER - Window resize par camera aur renderer adjust karo
    // ========================================
    const handleResize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight)              // Renderer ka size update karo
      camera.aspect = window.innerWidth / window.innerHeight               // Camera ka aspect ratio update karo
      camera.updateProjectionMatrix()                                      // Camera ko refresh karo
    }

    // ========================================
    // EVENT LISTENERS - Window events ko listen karo
    // ========================================
    window.addEventListener('scroll', handleScroll)    // Scroll par handleScroll call hoga
    window.addEventListener('resize', handleResize)   // Resize par handleResize call hoga

    // ========================================
    // CLEANUP - Component unmount hote waqt sab kuch saaf karo
    // ========================================
    return () => {
      // Bee ko scene se hatao agar hai to
      if (beeRef.current && sceneRef.current) {
        sceneRef.current.remove(beeRef.current)
        beeRef.current = null
      }
      
      // Agar koi GSAP animation chal rahi hai to usko stop karo
      if (beeRef.current) {
        gsap.killTweensOf(beeRef.current.position)
        gsap.killTweensOf(beeRef.current.rotation)
      }
      
      // Event listeners ko remove karo (memory leak prevent karne ke liye)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleResize)
      
      // Timeouts aur animation frames ko cancel karo
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }
      
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current)
      }
      
      // Renderer ko dispose karo (cleanup)
      if (rendererRef.current) {
        if (container3DRef.current && rendererRef.current.domElement) {
          container3DRef.current.removeChild(rendererRef.current.domElement)
        }
        rendererRef.current.dispose()
      }
    }
  }, [])  // Empty array = sirf ek baar run karo (mount par)

  return (
    <>
      <header>
        <div className="content-fit">
          <div className="logo">Demon Bee</div>
          <nav>
            <ul>
              <li>Contacts</li>
              <li>Category</li>
              <li>Login</li>
            </ul>
          </nav>
        </div>
      </header>
      <div className="section" id="banner">
        <div className="content-fit">
          <div className="title" data-before="WEBSITEDESIGN">3D ANIMATION</div>
        </div>
        <img
          src="/img/flower.png"
          className="decorate"
          alt=""
          style={{ width: '50vw', bottom: 0, right: 0 }}
        />
        <img
          src="/img/leaf.png"
          className="decorate"
          alt=""
          style={{ width: '30vw', bottom: 0, left: 0 }}
        />
      </div>
      <div className="section" id="intro">
        <div className="content-fit">
          <div className="number">01</div>
          <div className="des">
            <div className="title">3d animation design for website</div>
            <p>
              Lorem ipsum dolor sit, amet consectetur adipisicing elit. Voluptatibus voluptas a porro libero
              recusandae quae, aut ratione, incidunt laborum, necessitatibus similique enim doloremque ex.
              Laudantium obcaecati aspernatur doloremque illo beatae, maxime hic itaque consequatur nisi
              accusantium veritatis, voluptatem ratione! Placeat numquam nisi reiciendis harum quibusdam tempore
              eaque deleniti accusantium, veniam quae eos sed, asperiores laborum corporis odit mollitia
              consequatur adipisci? Quibusdam quis eos debitis non esse blanditiis laudantium rerum odit tempora?
              Corrupti maiores velit consequuntur cupiditate reiciendis similique provident repudiandae.
            </p>
          </div>
        </div>
      </div>
      <div className="section" id="description">
        <div className="content-fit">
          <div className="number">02</div>
          <div className="des">
            <div className="title">DEMON BEE</div>
            <p>
              Lorem ipsum dolor sit, amet consectetur adipisicing elit. Voluptatibus voluptas a porro libero
              recusandae quae, aut ratione, incidunt laborum, necessitatibus similique enim doloremque ex.
              Laudantium obcaecati aspernatur doloremque illo beatae, maxime hic itaque consequatur nisi
              accusantium veritatis, voluptatem ratione! Placeat numquam nisi reiciendis harum quibusdam tempore
              eaque deleniti accusantium, veniam quae eos sed, asperiores laborum corporis odit mollitia
              consequatur adipisci? Quibusdam quis eos debitis non esse blanditiis laudantium rerum odit tempora?
              Corrupti maiores velit consequuntur cupiditate reiciendis similique provident repudiandae.
            </p>
          </div>
        </div>
        <img
          src="/img/leaf1.png"
          className="decorate"
          alt=""
          style={{ width: '70vw', bottom: 0, right: 0, zIndex: 101 }}
        />
      </div>
      <div className="section" id="contact">
        <div className="content-fit">
          <div className="number">03</div>
          <div className="des">
            <div className="title">CONTACT</div>
            <table>
              <tbody>
                <tr>
                  <td>Email</td>
                  <td>test@gmail.com</td>
                </tr>
                <tr>
                  <td>Phone</td>
                  <td>+841.231.235</td>
                </tr>
                <tr>
                  <td>Website</td>
                  <td>demonbeeweb.com</td>
                </tr>
                <tr>
                  <td>Youtube</td>
                  <td>@demonbee</td>
                </tr>
              </tbody>
            </table>
            <div className="sign">Demon Bee</div>
          </div>
        </div>
      </div>
      <div id="container3D" ref={container3DRef}></div>
    </>
  )
}

export default App
