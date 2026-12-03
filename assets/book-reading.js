'use strict';

function enhanceContents() {
  const contents = document.querySelector('.toc');
  const entries = contents?.querySelector('ol');
  if (!entries) return;

  // 让窄屏和桌面共用同一份目录，浏览器会处理目录开合和键盘操作。
  const narrowScreen = window.matchMedia('(max-width: 900px)');
  const disclosure = document.createElement('details');
  disclosure.className = 'toc-disclosure';
  const summary = document.createElement('summary');
  summary.textContent = contents.getAttribute('aria-label') ?? '本页目录';
  const syncContents = () => {
    disclosure.open = !narrowScreen.matches || entries.contains(document.activeElement);
  };

  entries.before(disclosure);
  disclosure.append(summary, entries);
  syncContents();
  narrowScreen.addEventListener('change', syncContents);
}

function enhanceScrollFrames() {
  if (!('ResizeObserver' in window)) return;

  const scrollFrames = document.querySelectorAll('.figure-scroll, .command-table, .report-table');
  const hints = new Map();
  const observer = new ResizeObserver((changes) => {
    // 图像、命令或视口宽度变化后，按实际溢出决定是否显示提示和接收焦点。
    for (const { target } of changes) {
      const { frame, hint, label } = hints.get(target);
      const hasOverflow = frame.scrollWidth > frame.clientWidth + 1;
      hint.hidden = !hasOverflow;
      if (hasOverflow) {
        frame.tabIndex = 0;
        frame.setAttribute('role', 'group');
        frame.setAttribute('aria-label', label);
      } else {
        frame.removeAttribute('tabindex');
        frame.removeAttribute('role');
        frame.removeAttribute('aria-label');
      }
    }
  });

  for (const frame of scrollFrames) {
    const figure = frame.classList.contains('figure-scroll');
    const table = frame.classList.contains('report-table') ? '数据表' : '命令表';
    const hint = document.createElement('p');
    hint.className = 'scroll-hint';
    hint.textContent = figure ? '横向滑动查看全图' : `横向滑动查看整张${table}`;
    hint.hidden = true;
    frame.before(hint);

    const content = frame.firstElementChild;
    const entry = { frame, hint, label: figure ? '可横向滚动的插图' : `可横向滚动的${table}` };
    hints.set(frame, entry);
    observer.observe(frame);
    if (content) {
      hints.set(content, entry);
      observer.observe(content);
    }
  }
}

enhanceContents();
enhanceScrollFrames();
