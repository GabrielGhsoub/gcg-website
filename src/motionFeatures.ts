// The framer-motion animation engine, in its own file so it loads after the first paint
// (see LazyMotion in App.tsx) instead of delaying the page. This is the smaller of the two
// engines: it animates, reveals on scroll and plays exits. Dragging and layout animation need
// `domMax` instead, which is about a third larger.
export { domAnimation } from 'framer-motion'
