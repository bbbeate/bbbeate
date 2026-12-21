const plate = document.querySelector('.plate')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
const driftSpeed = 24
const maxThrowSpeed = 1500
const settleRate = 1.5
const spinSpeed = 5

let x = innerWidth * 0.1
let y = innerHeight * 0.15
let vx = 0
let vy = 0
let rotation = -8
let drag = null
let lastFrame = performance.now()

const startDrifting = () => {
  if (reducedMotion) return
  const angle = Math.random() * Math.PI * 2
  vx = Math.cos(angle) * driftSpeed
  vy = Math.sin(angle) * driftSpeed
}

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

const keepInView = () => {
  const maxX = Math.max(innerWidth - plate.offsetWidth, 0)
  const maxY = Math.max(innerHeight - plate.offsetHeight, 0)
  if (x < 0 || x > maxX) vx = x < 0 ? Math.abs(vx) : -Math.abs(vx)
  if (y < 0 || y > maxY) vy = y < 0 ? Math.abs(vy) : -Math.abs(vy)
  x = clamp(x, 0, maxX)
  y = clamp(y, 0, maxY)
}

const settleToDrift = dt => {
  const speed = Math.hypot(vx, vy) || 1
  const target = driftSpeed + (speed - driftSpeed) * Math.exp(-dt * settleRate)
  vx *= target / speed
  vy *= target / speed
}

const frame = now => {
  const dt = Math.min((now - lastFrame) / 1000, 0.05)
  lastFrame = now
  if (!drag && !reducedMotion) {
    x += vx * dt
    y += vy * dt
    rotation += spinSpeed * dt
    keepInView()
    settleToDrift(dt)
  }
  plate.style.transform = `translate(${x}px, ${y}px) rotate(${rotation}deg)`
  requestAnimationFrame(frame)
}

plate.addEventListener('pointerdown', e => {
  plate.setPointerCapture(e.pointerId)
  drag = { offsetX: e.clientX - x, offsetY: e.clientY - y, px: e.clientX, py: e.clientY, t: e.timeStamp }
  vx = 0
  vy = 0
})

plate.addEventListener('pointermove', e => {
  if (!drag) return
  x = e.clientX - drag.offsetX
  y = e.clientY - drag.offsetY
  const dt = (e.timeStamp - drag.t) / 1000
  if (dt > 0) {
    vx = (vx + (e.clientX - drag.px) / dt) / 2
    vy = (vy + (e.clientY - drag.py) / dt) / 2
  }
  drag.px = e.clientX
  drag.py = e.clientY
  drag.t = e.timeStamp
})

const release = e => {
  if (!drag) return
  const held = e.timeStamp - drag.t > 80
  drag = null
  if (held) return startDrifting()
  const speed = Math.hypot(vx, vy)
  if (speed > maxThrowSpeed) {
    vx *= maxThrowSpeed / speed
    vy *= maxThrowSpeed / speed
  }
}

plate.addEventListener('pointerup', release)
plate.addEventListener('pointercancel', release)

startDrifting()
requestAnimationFrame(frame)
