// Títulos de seção ([data-reveal]) surgem linha a linha, de dentro de uma máscara,
// quando entram na tela.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

export function splitLines(el) {
  return SplitText.create(el, { type: 'lines', mask: 'lines' });
}

/**
 * Esconde os títulos já (o CSS os segura até aqui) e só libera a animação quando `ready` resolve:
 * a cortina abre com eles escondidos, em vez de mostrá-los, escondê-los e animá-los de novo.
 */
export function initReveal(raiz = document, { reduced = false, ready = Promise.resolve() } = {}) {
  if (reduced) return;
  raiz.querySelectorAll('[data-reveal]').forEach((el) => {
    let gatilho;
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      onSplit(split) {
        const animacao = gsap.from(split.lines, {
          yPercent: 160,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.09,
          paused: true,
          lazy: false,  // esconde agora, não no próximo quadro
        });
        ready.then(() => {
          gatilho?.kill();  // de uma divisão anterior (a largura da página mudou)
          gatilho = ScrollTrigger.create({
            trigger: el, start: 'top 85%', once: true, onEnter: () => animacao.play(),
          });
        });
        return animacao;
      },
    });
    gsap.set(el, { visibility: 'visible' });
  });
  ready.then(() => ScrollTrigger.refresh());
}
