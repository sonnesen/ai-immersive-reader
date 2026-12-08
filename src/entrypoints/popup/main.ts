document.getElementById("options")?.addEventListener("click", async () => {
  try {
    await browser.runtime.openOptionsPage();
    window.close();
  } catch {
    // Sem isto a rejeição ficava sem tratamento e o popup fechava sem aviso.
    const status = document.getElementById("status");
    if (status) status.textContent = "Não foi possível abrir as opções.";
  }
});
