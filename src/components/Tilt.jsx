'use client'

import React, { useEffect, useState } from 'react'
import { motion, useReducedMotion, useSpring } from 'framer-motion'

const spring = { stiffness: 200, damping: 20, mass: 0.6 }

// 3D tilt that follows the pointer, with a soft gold glare (see .tilt in globals.css).
// Uses framer-motion rotateX/rotateY so it composes with the element's own enter animation.
// Only on devices with a fine pointer that hovers, and never with reduced motion.
const Tilt = ({ as = 'div', max = 6, className = '', style, children, ...rest }) => {
  const reduce = useReducedMotion()
  const [enabled, setEnabled] = useState(false)
  const rotateX = useSpring(0, spring)
  const rotateY = useSpring(0, spring)
  const Tag = motion[as]

  useEffect(() => {
    const query = window.matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => setEnabled(!reduce && query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [reduce])

  if (!enabled) return <Tag className={className} style={style} {...rest}>{children}</Tag>

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width
    const y = (e.clientY - rect.top) / rect.height
    rotateY.set((x - 0.5) * 2 * max)
    rotateX.set((0.5 - y) * 2 * max)
    e.currentTarget.style.setProperty('--gx', `${x * 100}%`)
    e.currentTarget.style.setProperty('--gy', `${y * 100}%`)
  }

  const handleLeave = () => {
    rotateX.set(0)
    rotateY.set(0)
  }

  return (
    <Tag
      className={`${className} tilt`}
      style={{ ...style, rotateX, rotateY, transformPerspective: 1100 }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      {...rest}
    >
      {children}
    </Tag>
  )
}

export default Tilt
