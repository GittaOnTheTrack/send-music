const destination = 'https://www.nero.fan/u/jittaonthetrack';
  function finishIntro() {
    if (!document.documentElement.classList.contains('launch-failed')) return;
    observer.disconnect();
    location.replace(destination);
  }
  const observer = new MutationObserver(finishIntro);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  finishIntro();
