import { nextTick, onBeforeUnmount, onMounted, shallowRef, watch, type Ref } from 'vue'

type Position = { left: number; width: number }
type Handoff = Position & { scope: string; viewport: string; time: number }

// Prototype pages recreate the header. Carry its last painted position into the next mount.
let handoff: Handoff | undefined
const duration = 340
const viewport = () => `${window.innerWidth}:${window.innerHeight}`

export function useNavigationIndicator(
  navigation: Ref<HTMLElement | undefined>,
  indicator: Ref<HTMLElement | undefined>,
  activePath: Ref<string | undefined>,
  scope: Ref<string>,
) {
  const indicatorStyle = shallowRef({ width: '0px', transform: 'translateX(0px)', opacity: '0' })
  let mounted = false
  let visible = false
  let revision = 0
  let animation: Animation | undefined
  let observer: ResizeObserver | undefined
  let motionPreference: MediaQueryList | undefined
  let goal: (Position & { origin: number; scope: string }) | undefined

  async function position(animate: boolean, previousMount?: Handoff) {
    if (!mounted || !navigation.value || !indicator.value) return
    const selected = navigation.value.querySelector<HTMLElement>('[aria-current="page"]')
    if (!selected) {
      revision++
      animation?.cancel()
      animation = undefined
      visible = false
      goal = undefined
      indicatorStyle.value = { ...indicatorStyle.value, opacity: '0' }
      return
    }

    const target = selected.getBoundingClientRect()
    const origin = navigation.value.getBoundingClientRect().left
    const left = target.left - origin
    if (
      goal?.scope === scope.value &&
      visible &&
      Math.abs(goal.left - left) < 0.1 &&
      Math.abs(goal.width - target.width) < 0.1 &&
      Math.abs(goal.origin - origin) < 0.1
    )
      return

    const before =
      previousMount ||
      (visible && goal?.scope === scope.value ? indicator.value.getBoundingClientRect() : undefined)
    const currentRevision = ++revision
    animation?.cancel()
    animation = undefined
    goal = { left, width: target.width, origin, scope: scope.value }
    visible = true
    indicatorStyle.value = {
      width: `${target.width}px`,
      transform: `translateX(${left}px)`,
      opacity: '1',
    }
    await nextTick()
    if (!mounted || revision !== currentRevision || !indicator.value) return
    if (!animate || !before || motionPreference?.matches) return
    if (Math.abs(before.left - target.left) < 0.1 && Math.abs(before.width - target.width) < 0.1) return

    animation = indicator.value.animate(
      [
        { transform: `translateX(${before.left - origin}px)`, width: `${before.width}px` },
        { transform: `translateX(${left}px)`, width: `${target.width}px` },
      ],
      { duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
  }

  function reduceMotion() {
    if (motionPreference?.matches) {
      animation?.cancel()
      animation = undefined
    }
  }

  watch([activePath, scope], () => void position(true), { flush: 'post' })
  onMounted(() => {
    mounted = true
    motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    motionPreference.addEventListener('change', reduceMotion)
    const previous =
      handoff?.scope === scope.value &&
      handoff.viewport === viewport() &&
      performance.now() - handoff.time < 1500
        ? handoff
        : undefined
    handoff = undefined
    void position(true, previous)
    observer = new ResizeObserver(() => void position(false))
    if (navigation.value) {
      observer.observe(navigation.value)
      navigation.value.querySelectorAll('button').forEach((button) => observer!.observe(button))
    }
    void document.fonts.ready.then(() => position(false))
  })

  onBeforeUnmount(() => {
    if (visible && activePath.value && indicator.value && !motionPreference?.matches) {
      const rect = indicator.value.getBoundingClientRect()
      handoff = {
        left: rect.left,
        width: rect.width,
        scope: scope.value,
        viewport: viewport(),
        time: performance.now(),
      }
    } else handoff = undefined
    mounted = false
    revision++
    observer?.disconnect()
    animation?.cancel()
    motionPreference?.removeEventListener('change', reduceMotion)
  })
  return indicatorStyle
}
