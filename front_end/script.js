const IMAGENS_POR_CATEGORIA = {
    "standard": "img/quarto-standard.jpg",
    "luxo": "img/quarto-luxo.jpg",
    "suíte": "img/quarto-suite.jpg",
    "suite": "img/quarto-suite.jpg",
    "suíte master": "img/quarto-master.jpg",
    "suite master": "img/quarto-master.jpg"
};

const DESCRICOES_CATEGORIA = {
    "standard": {
        descricao: "Acomodação acolhedora e silenciosa com cama king, enxoval em algodão egípcio e iluminação suave.",
        comodidades: ["Wi-Fi de alta velocidade", "Ar-condicionado silencioso", "Café da manhã artesanal incluso", "Mesa de leitura e trabalho"]
    },
    "luxo": {
        descricao: "Ambiente amplo com cama de dossel em madeira nobre, armários sob medida e atmosfera serena.",
        comodidades: ["Cama king com dossel", "Enxoval em linho puro", "Amenidades botânicas de banho", "Acesso ao Spa & Piscina térmica"]
    },
    "suíte": {
        descricao: "Suíte generosa com pé-direito elevado, varanda privativa e área de estar banhada por luz natural.",
        comodidades: ["Varanda privativa arejada", "Sala de estar integrada", "Máquina de café espresso", "Acesso prioritário ao restaurante"]
    },
    "suíte master": {
        descricao: "Nossa experiência máxima de hospedagem: suíte ampla com jardim privativo, banheira de imersão e serviço de concierge.",
        comodidades: ["Vista panorâmica para os jardins", "Sala de banho dupla em madeira e pedra", "Check-in privativo na suíte", "Concierge dedicado 24h"]
    }
};

function escaparHtml(texto) {
    return String(texto ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function formatarMoeda(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function formatarData(dataIso) {
    if (!dataIso || !dataIso.includes("-")) return dataIso;
    const [ano, mes, dia] = dataIso.split("-");
    return `${dia}/${mes}/${ano}`;
}

function obterImagemQuarto(quarto) {
    if (quarto.imagem) return quarto.imagem;
    const chave = String(quarto.categoria || "").trim().toLowerCase();
    return IMAGENS_POR_CATEGORIA[chave] || "img/quarto-luxo.jpg";
}

function obterDetalhesCategoria(categoria) {
    const chave = String(categoria || "").trim().toLowerCase();
    return DESCRICOES_CATEGORIA[chave] || DESCRICOES_CATEGORIA["luxo"];
}

function hojeIso() {
    const agora = new Date();
    const offsetMs = agora.getTimezoneOffset() * 60000;
    return new Date(agora.getTime() - offsetMs).toISOString().split("T")[0];
}

function somarDiasIso(dataIso, dias) {
    const dt = new Date(`${dataIso}T12:00:00`);
    dt.setDate(dt.getDate() + dias);
    return dt.toISOString().split("T")[0];
}

function calcularDiarias(entrada, saida) {
    if (!entrada || !saida || saida <= entrada) return 0;
    const dt1 = new Date(`${entrada}T12:00:00`);
    const dt2 = new Date(`${saida}T12:00:00`);
    return Math.round((dt2 - dt1) / (1000 * 60 * 60 * 24));
}

function configurarMenuMobile() {
    const toggle = document.querySelector(".menu-toggle");
    const nav = document.getElementById("menu-principal");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", () => {
        const aberto = nav.classList.toggle("aberto");
        toggle.setAttribute("aria-expanded", String(aberto));
    });
}

/* =====================================================
   PÁGINA: INÍCIO
   ===================================================== */
async function inicializarInicio() {
    const formBusca = document.getElementById("form-busca-rapida");
    const inputEntrada = document.getElementById("busca-entrada");
    const inputSaida = document.getElementById("busca-saida");
    const selectHospedes = document.getElementById("busca-hospedes");
    const containerDestaques = document.getElementById("home-quartos-destaque");

    if (inputEntrada && inputSaida) {
        const hoje = hojeIso();
        const amanha = somarDiasIso(hoje, 1);
        const depoisAmanha = somarDiasIso(hoje, 2);

        inputEntrada.min = hoje;
        inputEntrada.value = amanha;
        inputSaida.min = depoisAmanha;
        inputSaida.value = depoisAmanha;

        inputEntrada.addEventListener("change", () => {
            if (!inputEntrada.value) return;
            const minSaida = somarDiasIso(inputEntrada.value, 1);
            inputSaida.min = minSaida;
            if (!inputSaida.value || inputSaida.value <= inputEntrada.value) {
                inputSaida.value = minSaida;
            }
        });
    }

    if (formBusca) {
        formBusca.addEventListener("submit", event => {
            event.preventDefault();
            const params = new URLSearchParams({
                entrada: inputEntrada.value,
                saida: inputSaida.value,
                hospedes: selectHospedes.value
            });
            window.location.href = `quartos.html?${params.toString()}`;
        });
    }

    if (containerDestaques) {
        try {
            const resp = await fetch("../api/quartos.php");
            const quartos = await resp.json();
            if (!Array.isArray(quartos)) throw new Error("Dados inválidos");

            const selecionados = quartos.slice(0, 3);
            containerDestaques.innerHTML = selecionados.map(quarto => {
                const imagem = escaparHtml(obterImagemQuarto(quarto));
                const categoria = escaparHtml(quarto.categoria);
                const numero = escaparHtml(quarto.numero);
                const pessoas = Number(quarto.capacidade) === 1 ? "1 pessoa" : `${quarto.capacidade} pessoas`;

                return `
                    <article class="card-quarto">
                        <a href="quartos.html?categoria=${encodeURIComponent(quarto.categoria)}" class="card-quarto-imagem">
                            <img src="${imagem}" alt="Quarto ${numero} - ${categoria}" loading="lazy">
                            <span class="badge-categoria">${categoria}</span>
                        </a>
                        <div class="card-quarto-conteudo">
                            <h3>Quarto ${numero}</h3>
                            <p class="detalhe-quarto">Capacidade para até ${pessoas}</p>
                            <div class="card-quarto-rodape">
                                <div class="preco">
                                    ${formatarMoeda(quarto.valor_diaria)}
                                    <span>por diária</span>
                                </div>
                                <a href="reservas.html?quarto=${quarto.id}" class="btn-selecionar-quarto">
                                    Reservar
                                </a>
                            </div>
                        </div>
                    </article>
                `;
            }).join("");
        } catch (erro) {
            containerDestaques.innerHTML = `<p class="estado-vazio">Conecte o servidor PHP para carregar as suítes em destaque.</p>`;
        }
    }
}

/* =====================================================
   PÁGINA: QUARTOS
   ===================================================== */
async function inicializarQuartos() {
    const listaEl = document.getElementById("lista-quartos");
    const resumoEl = document.getElementById("resumo-busca-quartos");
    const inputEntrada = document.getElementById("filtro-entrada");
    const inputSaida = document.getElementById("filtro-saida");
    const selectHospedes = document.getElementById("filtro-hospedes");
    const selectOrdem = document.getElementById("filtro-ordem");

    const modal = document.getElementById("modal-quarto");
    const modalFechar = document.getElementById("modal-quarto-fechar");
    const modalImg = document.getElementById("modal-quarto-img");
    const modalCat = document.getElementById("modal-quarto-categoria");
    const modalTitulo = document.getElementById("modal-quarto-titulo");
    const modalDesc = document.getElementById("modal-quarto-descricao");
    const modalComod = document.getElementById("modal-quarto-comodidades");
    const modalCap = document.getElementById("modal-quarto-capacidade");
    const modalDiaria = document.getElementById("modal-quarto-diaria");
    const modalStatus = document.getElementById("modal-quarto-status");
    const modalReservar = document.getElementById("modal-quarto-reservar");

    const urlParams = new URLSearchParams(window.location.search);
    let quartosCache = [];
    let categoriaAtiva = urlParams.get("categoria") || "todos";

    const hoje = hojeIso();
    inputEntrada.min = hoje;
    inputEntrada.value = urlParams.get("entrada") || somarDiasIso(hoje, 1);
    inputSaida.min = somarDiasIso(inputEntrada.value, 1);
    inputSaida.value = urlParams.get("saida") || somarDiasIso(inputEntrada.value, 1);

    if (urlParams.get("hospedes")) {
        selectHospedes.value = urlParams.get("hospedes");
    }

    document.querySelectorAll(".filtro-btn").forEach(btn => {
        const cat = btn.dataset.categoria || "todos";
        btn.classList.toggle("ativo", cat.toLowerCase() === categoriaAtiva.toLowerCase());
        btn.addEventListener("click", () => {
            document.querySelectorAll(".filtro-btn").forEach(b => b.classList.remove("ativo"));
            btn.classList.add("ativo");
            categoriaAtiva = cat;
            renderizar();
        });
    });

    function montarUrlReserva(quartoId) {
        const params = new URLSearchParams({ quarto: String(quartoId) });
        if (inputEntrada.value && inputSaida.value && inputSaida.value > inputEntrada.value) {
            params.set("entrada", inputEntrada.value);
            params.set("saida", inputSaida.value);
        }
        return `reservas.html?${params.toString()}`;
    }

    function abrirModalQuarto(quarto) {
        const info = obterDetalhesCategoria(quarto.categoria);
        const diarias = calcularDiarias(inputEntrada.value, inputSaida.value);
        const disponivel = quarto.disponivel !== false;

        modalImg.src = obterImagemQuarto(quarto);
        modalImg.alt = `Quarto ${quarto.numero} - ${quarto.categoria}`;
        modalCat.textContent = quarto.categoria;
        modalTitulo.textContent = `Quarto ${quarto.numero}`;
        modalDesc.textContent = info.descricao;
        modalComod.innerHTML = info.comodidades.map(c => `<li>${escaparHtml(c)}</li>`).join("");

        const pessoas = Number(quarto.capacidade) === 1 ? "1 hóspede" : `Até ${quarto.capacidade} hóspedes`;
        modalCap.textContent = diarias > 0 ? `${pessoas} • ${diarias} diária(s)` : pessoas;
        modalDiaria.textContent = diarias > 0
            ? formatarMoeda(diarias * Number(quarto.valor_diaria))
            : `${formatarMoeda(quarto.valor_diaria)} / noite`;

        if (typeof quarto.disponivel === "boolean") {
            modalStatus.textContent = disponivel ? "Disponível no período" : "Indisponível no período";
            modalStatus.className = `disponibilidade-tag ${disponivel ? "ok" : "indisponivel"}`;
        } else {
            modalStatus.textContent = "";
        }

        modalReservar.href = montarUrlReserva(quarto.id);
        modalReservar.style.pointerEvents = disponivel ? "auto" : "none";
        modalReservar.style.opacity = disponivel ? "1" : "0.5";
        modalReservar.textContent = disponivel ? "Reservar este quarto" : "Indisponível nestas datas";

        modal.hidden = false;
        modal.setAttribute("aria-hidden", "false");
    }

    function fecharModal() {
        modal.hidden = true;
        modal.setAttribute("aria-hidden", "true");
    }

    modalFechar.addEventListener("click", fecharModal);
    modal.addEventListener("click", e => {
        if (e.target === modal) fecharModal();
    });
    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && !modal.hidden) fecharModal();
    });

    function renderizar() {
        const minCapacidade = Number(selectHospedes.value || 0);
        let filtrados = quartosCache.filter(q => {
            const matchCat = categoriaAtiva === "todos" || q.categoria.toLowerCase() === categoriaAtiva.toLowerCase();
            const matchCap = Number(q.capacidade) >= minCapacidade;
            return matchCat && matchCap;
        });

        const ordem = selectOrdem.value;
        filtrados.sort((a, b) => {
            if (ordem === "menor-preco") return Number(a.valor_diaria) - Number(b.valor_diaria);
            if (ordem === "maior-preco") return Number(b.valor_diaria) - Number(a.valor_diaria);
            return Number(a.numero) - Number(b.numero);
        });

        const diarias = calcularDiarias(inputEntrada.value, inputSaida.value);
        resumoEl.textContent = diarias > 0
            ? `Exibindo ${filtrados.length} acomodação(ões) para ${formatarData(inputEntrada.value)} a ${formatarData(inputSaida.value)} (${diarias} diária(s)).`
            : `Exibindo ${filtrados.length} acomodação(ões).`;

        if (filtrados.length === 0) {
            listaEl.innerHTML = `<p class="estado-vazio">Nenhum quarto encontrado para os filtros selecionados.</p>`;
            return;
        }

        listaEl.innerHTML = filtrados.map(quarto => {
            const imagem = escaparHtml(obterImagemQuarto(quarto));
            const categoria = escaparHtml(quarto.categoria);
            const numero = escaparHtml(quarto.numero);
            const pessoas = Number(quarto.capacidade) === 1 ? "1 pessoa" : `${quarto.capacidade} pessoas`;
            const temStatus = typeof quarto.disponivel === "boolean";
            const disponivel = quarto.disponivel !== false;

            return `
                <article class="card-quarto">
                    <div class="card-quarto-imagem" data-ver-id="${quarto.id}">
                        <img src="${imagem}" alt="Quarto ${numero} - ${categoria}" loading="lazy">
                        <span class="badge-categoria">${categoria}</span>
                        ${temStatus ? `<span class="badge-status ${disponivel ? "disponivel" : "ocupado"}">${disponivel ? "Disponível" : "Reservado"}</span>` : ""}
                    </div>
                    <div class="card-quarto-conteudo">
                        <h3>Quarto ${numero}</h3>
                        <p class="detalhe-quarto">Capacidade para até ${pessoas}</p>
                        <div class="card-quarto-rodape">
                            <div class="preco">
                                ${formatarMoeda(quarto.valor_diaria)}
                                <span>por diária</span>
                            </div>
                            <div class="card-acoes-grupo">
                                <button type="button" class="btn-detalhes" data-ver-id="${quarto.id}">Detalhes</button>
                                ${disponivel
                                    ? `<a href="${montarUrlReserva(quarto.id)}" class="btn-selecionar-quarto">Reservar</a>`
                                    : `<button type="button" class="btn-selecionar-quarto" disabled>Indisponível</button>`}
                            </div>
                        </div>
                    </div>
                </article>
            `;
        }).join("");
    }

    async function carregar() {
        const entrada = inputEntrada.value;
        const saida = inputSaida.value;
        const params = (entrada && saida && saida > entrada)
            ? `?data_entrada=${encodeURIComponent(entrada)}&data_saida=${encodeURIComponent(saida)}`
            : "";

        try {
            const resp = await fetch(`../api/quartos.php${params}`);
            const dados = await resp.json();
            if (!Array.isArray(dados)) throw new Error("Erro ao listar quartos.");
            quartosCache = dados;
            renderizar();
        } catch (erro) {
            listaEl.innerHTML = `<p class="estado-vazio">Não foi possível carregar os quartos. Verifique se o servidor PHP está ativo.</p>`;
        }
    }

    listaEl.addEventListener("click", event => {
        const trigger = event.target.closest("[data-ver-id]");
        if (!trigger) return;
        const id = Number(trigger.dataset.verId);
        const quarto = quartosCache.find(q => Number(q.id) === id);
        if (quarto) abrirModalQuarto(quarto);
    });

    inputEntrada.addEventListener("change", () => {
        if (inputEntrada.value) {
            const minSaida = somarDiasIso(inputEntrada.value, 1);
            inputSaida.min = minSaida;
            if (!inputSaida.value || inputSaida.value <= inputEntrada.value) {
                inputSaida.value = minSaida;
            }
        }
        carregar();
    });
    inputSaida.addEventListener("change", carregar);
    selectHospedes.addEventListener("change", renderizar);
    selectOrdem.addEventListener("change", renderizar);

    await carregar();
}

/* =====================================================
   PÁGINA: EXPERIÊNCIAS
   ===================================================== */
function inicializarExperiencias() {
    const dadosExp = {
        spa: {
            img: "img/hotel-spa.jpg",
            alt: "Piscina térmica e área de bem-estar do Pamarelli Hotel",
            etiqueta: "Bem-estar & Equilíbrio",
            titulo: "Spa Botânico & Piscina Térmica",
            texto: "Um santuário de tranquilidade com piscina coberta aquecida, aromaterapia com óleos essenciais naturais e salas privativas de massagem terapêutica.",
            detalhes: [
                "Funcionamento diário das 07h às 22h",
                "Acesso cortesia para hóspedes de todas as suítes",
                "Chás orgânicos e toalhas aquecidas disponíveis"
            ]
        },
        gastronomia: {
            img: "img/hotel-restaurante.jpg",
            alt: "Salão do restaurante Pamarelli Hotel",
            etiqueta: "Sabor & Tradição",
            titulo: "Restaurante Pamarelli",
            texto: "Cozinha sazonal com ingredientes frescos de produtores locais, carta de vinhos selecionada e café da manhã servido sem pressa no salão principal.",
            detalhes: [
                "Café da manhã artesanal das 06h30 às 10h30",
                "Jantar à la carte com menu degustação às sextas e sábados",
                "Serviço de quarto disponível até 23h"
            ]
        },
        arquitetura: {
            img: "img/hero-hotel.jpg",
            alt: "Hall de entrada e lounge do Pamarelli Hotel",
            etiqueta: "Design & Sossego",
            titulo: "Galeria & Lounge de Leitura",
            texto: "Ambientes desenhados com madeira maciça, iluminação natural generosa e curadoria fotográfica para momentos de leitura ou conversas tranquilas.",
            detalhes: [
                "Biblioteca com acervo de arte e arquitetura",
                "Chá da tarde cortesia às 17h no lounge",
                "Concierge disponível para roteiros privativos"
            ]
        }
    };

    const imgEl = document.getElementById("exp-img");
    const etiquetaEl = document.getElementById("exp-etiqueta");
    const tituloEl = document.getElementById("exp-titulo");
    const textoEl = document.getElementById("exp-texto");
    const detalhesEl = document.getElementById("exp-detalhes");
    const imgTrigger = document.getElementById("exp-imagem-trigger");

    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxLegenda = document.getElementById("lightbox-legenda");
    const lightboxFechar = document.getElementById("lightbox-fechar");

    function abrirLightbox(src, alt, legenda) {
        lightboxImg.src = src;
        lightboxImg.alt = alt;
        lightboxLegenda.textContent = legenda;
        lightbox.hidden = false;
        lightbox.setAttribute("aria-hidden", "false");
    }

    function fecharLightbox() {
        lightbox.hidden = true;
        lightbox.setAttribute("aria-hidden", "true");
    }

    document.querySelectorAll(".exp-tab").forEach(tab => {
        tab.addEventListener("click", () => {
            document.querySelectorAll(".exp-tab").forEach(t => t.classList.remove("ativo"));
            tab.classList.add("ativo");
            const item = dadosExp[tab.dataset.exp];
            if (!item) return;

            imgEl.src = item.img;
            imgEl.alt = item.alt;
            etiquetaEl.textContent = item.etiqueta;
            tituloEl.textContent = item.titulo;
            textoEl.textContent = item.texto;
            detalhesEl.innerHTML = item.detalhes.map(d => `<li>${escaparHtml(d)}</li>`).join("");
        });
    });

    if (imgTrigger) {
        imgTrigger.addEventListener("click", () => {
            abrirLightbox(imgEl.src, imgEl.alt, tituloEl.textContent);
        });
    }

    document.querySelectorAll(".item-galeria").forEach(fig => {
        fig.addEventListener("click", () => {
            const img = fig.querySelector("img");
            abrirLightbox(img.src, img.alt, fig.dataset.caption || img.alt);
        });
    });

    lightboxFechar.addEventListener("click", fecharLightbox);
    lightbox.addEventListener("click", e => {
        if (e.target === lightbox) fecharLightbox();
    });
    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && !lightbox.hidden) fecharLightbox();
    });
}

/* =====================================================
   PÁGINA: RESERVAS
   ===================================================== */
async function inicializarReservas() {
    const selectQuartoEl = document.getElementById("reserva-quarto");
    const inputEntradaEl = document.getElementById("reserva-entrada");
    const inputSaidaEl = document.getElementById("reserva-saida");
    const inputNomeEl = document.getElementById("reserva-nome");
    const inputEmailEl = document.getElementById("reserva-email");
    const resumoDetalhesEl = document.getElementById("resumo-detalhes");
    const resumoDisponibilidadeEl = document.getElementById("resumo-disponibilidade");
    const resumoTotalEl = document.getElementById("resumo-total");
    const feedbackEl = document.getElementById("feedback-reserva");
    const formReservaEl = document.getElementById("form-reserva");
    const btnConfirmarEl = document.getElementById("btn-confirmar-reserva");
    const listaReservasEl = document.getElementById("lista-reservas");
    const contadorReservasEl = document.getElementById("contador-reservas");
    const buscaReservasEl = document.getElementById("busca-reservas");

    const previewBox = document.getElementById("preview-quarto-selecionado");
    const previewImg = document.getElementById("preview-quarto-img");
    const previewCat = document.getElementById("preview-quarto-cat");
    const previewNome = document.getElementById("preview-quarto-nome");
    const previewMeta = document.getElementById("preview-quarto-meta");

    const urlParams = new URLSearchParams(window.location.search);
    const quartoParam = urlParams.get("quarto");
    let quartosCache = [];
    let reservasCache = [];
    let cancelamentoPendenteId = null;

    function mostrarFeedback(mensagem, tipo) {
        feedbackEl.textContent = mensagem;
        feedbackEl.className = `feedback-mensagem ${tipo}`;
        feedbackEl.hidden = false;
    }

    function limparFeedback() {
        feedbackEl.hidden = true;
        feedbackEl.textContent = "";
    }

    const hoje = hojeIso();
    inputEntradaEl.min = hoje;
    inputEntradaEl.value = urlParams.get("entrada") || somarDiasIso(hoje, 1);
    inputSaidaEl.min = somarDiasIso(inputEntradaEl.value, 1);
    inputSaidaEl.value = urlParams.get("saida") || somarDiasIso(inputEntradaEl.value, 1);

    function atualizarPreviewEResumo() {
        const quartoId = Number(selectQuartoEl.value);
        const quarto = quartosCache.find(q => Number(q.id) === quartoId);
        const diarias = calcularDiarias(inputEntradaEl.value, inputSaidaEl.value);

        if (!quarto) {
            previewBox.hidden = true;
            resumoDetalhesEl.textContent = "Selecione um quarto e um período válido para calcular o valor.";
            resumoDisponibilidadeEl.textContent = "";
            resumoTotalEl.textContent = "R$ 0,00";
            return;
        }

        const pessoas = Number(quarto.capacidade) === 1 ? "1 hóspede" : `Até ${quarto.capacidade} hóspedes`;
        previewImg.src = obterImagemQuarto(quarto);
        previewImg.alt = `Quarto ${quarto.numero}`;
        previewCat.textContent = quarto.categoria;
        previewNome.textContent = `Quarto ${quarto.numero}`;
        previewMeta.textContent = `${pessoas} • ${formatarMoeda(quarto.valor_diaria)} por diária`;
        previewBox.hidden = false;

        if (diarias <= 0) {
            resumoDetalhesEl.textContent = "Escolha uma data de check-out posterior ao check-in.";
            resumoDisponibilidadeEl.textContent = "";
            resumoTotalEl.textContent = "R$ 0,00";
            return;
        }

        const total = diarias * Number(quarto.valor_diaria);
        const labelDiaria = diarias === 1 ? "1 diária" : `${diarias} diárias`;
        resumoDetalhesEl.textContent = `Quarto ${quarto.numero} (${quarto.categoria}) • ${labelDiaria}`;
        resumoTotalEl.textContent = formatarMoeda(total);

        if (quarto.disponivel === false) {
            resumoDisponibilidadeEl.textContent = "Indisponível para as datas escolhidas";
            resumoDisponibilidadeEl.className = "disponibilidade-tag indisponivel";
        } else {
            resumoDisponibilidadeEl.textContent = "Disponível para reserva imediata";
            resumoDisponibilidadeEl.className = "disponibilidade-tag ok";
        }
    }

    function preencherSelectQuartos(quartos) {
        const valorDesejado = selectQuartoEl.value || quartoParam || "";
        selectQuartoEl.innerHTML = `<option value="">Selecione um quarto...</option>`;

        quartos.forEach(quarto => {
            const indisponivel = quarto.disponivel === false;
            const option = document.createElement("option");
            option.value = quarto.id;
            option.textContent = `Quarto ${quarto.numero} — ${quarto.categoria} (${formatarMoeda(quarto.valor_diaria)}/diária)${indisponivel ? " [Indisponível]" : ""}`;
            selectQuartoEl.appendChild(option);
        });

        if (valorDesejado && quartos.some(q => String(q.id) === String(valorDesejado))) {
            selectQuartoEl.value = String(valorDesejado);
        } else if (quartos.length > 0) {
            const primeiroLivre = quartos.find(q => q.disponivel !== false) || quartos[0];
            selectQuartoEl.value = String(primeiroLivre.id);
        }
    }

    function renderizarReservas() {
        const termo = (buscaReservasEl.value || "").trim().toLowerCase();
        const filtradas = termo
            ? reservasCache.filter(r =>
                String(r.hospede_nome || "").toLowerCase().includes(termo) ||
                String(r.quarto_numero || "").toLowerCase().includes(termo) ||
                String(r.quarto_categoria || "").toLowerCase().includes(termo)
            )
            : reservasCache;

        contadorReservasEl.textContent = String(filtradas.length);

        if (filtradas.length === 0) {
            listaReservasEl.innerHTML = `<p class="estado-vazio">Nenhuma reserva encontrada.</p>`;
            return;
        }

        listaReservasEl.innerHTML = filtradas.map(reserva => {
            const img = escaparHtml(reserva.quarto_imagem || obterImagemQuarto({ categoria: reserva.quarto_categoria }));
            const numero = escaparHtml(reserva.quarto_numero || reserva.quarto_id);
            const categoria = escaparHtml(reserva.quarto_categoria || "Quarto");
            const hospede = escaparHtml(reserva.hospede_nome || `Hóspede #${reserva.usuario_id}`);
            const entrada = formatarData(reserva.data_entrada);
            const saida = formatarData(reserva.data_saida);
            const valor = formatarMoeda(reserva.valor_total);
            const aguardandoConfirmacao = cancelamentoPendenteId === Number(reserva.id);

            return `
                <div class="item-reserva">
                    <img src="${img}" alt="Quarto ${numero}">
                    <div class="item-reserva-info">
                        <h4>Quarto ${numero} &mdash; ${categoria}</h4>
                        <p>${hospede}</p>
                        <p>${entrada} até ${saida}</p>
                    </div>
                    <div class="item-reserva-acoes">
                        <span class="item-reserva-valor">${valor}</span>
                        <button type="button"
                                class="btn-cancelar-reserva ${aguardandoConfirmacao ? "confirmar" : ""}"
                                data-cancelar-id="${reserva.id}">
                            ${aguardandoConfirmacao ? "Confirmar cancelamento" : "Cancelar"}
                        </button>
                    </div>
                </div>
            `;
        }).join("");
    }

    async function carregarQuartos() {
        const entrada = inputEntradaEl.value;
        const saida = inputSaidaEl.value;
        const params = (entrada && saida && saida > entrada)
            ? `?data_entrada=${encodeURIComponent(entrada)}&data_saida=${encodeURIComponent(saida)}`
            : "";

        try {
            const resp = await fetch(`../api/quartos.php${params}`);
            const dados = await resp.json();
            if (!Array.isArray(dados)) throw new Error("Erro");
            quartosCache = dados;
            preencherSelectQuartos(quartosCache);
            atualizarPreviewEResumo();
        } catch (erro) {
            mostrarFeedback("Não foi possível carregar os quartos. Verifique o servidor PHP.", "erro");
        }
    }

    async function carregarReservas() {
        try {
            const resp = await fetch("../api/reservas.php");
            const dados = await resp.json();
            if (!Array.isArray(dados)) throw new Error("Erro");
            reservasCache = dados;
            renderizarReservas();
        } catch (erro) {
            listaReservasEl.innerHTML = `<p class="estado-vazio">Não foi possível carregar as reservas.</p>`;
        }
    }

    selectQuartoEl.addEventListener("change", () => {
        limparFeedback();
        atualizarPreviewEResumo();
    });

    inputEntradaEl.addEventListener("change", async () => {
        limparFeedback();
        if (inputEntradaEl.value) {
            const minSaida = somarDiasIso(inputEntradaEl.value, 1);
            inputSaidaEl.min = minSaida;
            if (!inputSaidaEl.value || inputSaidaEl.value <= inputEntradaEl.value) {
                inputSaidaEl.value = minSaida;
            }
        }
        await carregarQuartos();
    });

    inputSaidaEl.addEventListener("change", async () => {
        limparFeedback();
        await carregarQuartos();
    });

    buscaReservasEl.addEventListener("input", renderizarReservas);

    listaReservasEl.addEventListener("click", async event => {
        const botao = event.target.closest(".btn-cancelar-reserva");
        if (!botao) return;

        const id = Number(botao.dataset.cancelarId);
        if (!id) return;

        if (cancelamentoPendenteId !== id) {
            cancelamentoPendenteId = id;
            renderizarReservas();
            return;
        }

        botao.disabled = true;
        botao.textContent = "Cancelando...";

        try {
            const resp = await fetch("../api/reservas.php", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id })
            });
            const resultado = await resp.json();
            if (!resp.ok || resultado.erro) {
                throw new Error(resultado.Mensagem || "Erro ao cancelar reserva.");
            }
            cancelamentoPendenteId = null;
            mostrarFeedback("Reserva cancelada com sucesso.", "sucesso");
            await Promise.all([carregarQuartos(), carregarReservas()]);
        } catch (erro) {
            cancelamentoPendenteId = null;
            mostrarFeedback(erro.message || "Erro ao cancelar reserva.", "erro");
            renderizarReservas();
        }
    });

    formReservaEl.addEventListener("submit", async event => {
        event.preventDefault();
        limparFeedback();

        const quartoId = Number(selectQuartoEl.value);
        const dataEntrada = inputEntradaEl.value;
        const dataSaida = inputSaidaEl.value;
        const nome = inputNomeEl.value.trim();
        const email = inputEmailEl.value.trim();

        if (!quartoId) {
            mostrarFeedback("Selecione um quarto para continuar.", "erro");
            return;
        }
        if (!dataEntrada || !dataSaida || dataSaida <= dataEntrada) {
            mostrarFeedback("A data de check-out deve ser posterior ao check-in.", "erro");
            return;
        }
        if (!nome || !email || !email.includes("@")) {
            mostrarFeedback("Preencha seu nome completo e um e-mail válido.", "erro");
            return;
        }

        btnConfirmarEl.disabled = true;
        btnConfirmarEl.textContent = "Confirmando...";

        try {
            const resp = await fetch("../api/reservas.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    quarto_id: quartoId,
                    data_entrada: dataEntrada,
                    data_saida: dataSaida,
                    nome,
                    email
                })
            });
            const resultado = await resp.json();

            if (!resp.ok || resultado.erro) {
                throw new Error(resultado.Mensagem || "Não foi possível concluir a reserva.");
            }

            mostrarFeedback(
                `${resultado.Mensagem} Total: ${formatarMoeda(resultado.valor_total)} (${resultado.diarias} diária(s)).`,
                "sucesso"
            );
            inputNomeEl.value = "";
            inputEmailEl.value = "";
            await Promise.all([carregarQuartos(), carregarReservas()]);
        } catch (erro) {
            mostrarFeedback(erro.message || "Erro ao registrar reserva.", "erro");
        } finally {
            btnConfirmarEl.disabled = false;
            btnConfirmarEl.textContent = "Confirmar reserva";
        }
    });

    await Promise.all([carregarQuartos(), carregarReservas()]);
}

/* =====================================================
   INICIALIZAÇÃO POR PÁGINA
   ===================================================== */
configurarMenuMobile();

const paginaAtual = document.body.dataset.page;
if (paginaAtual === "inicio") inicializarInicio();
if (paginaAtual === "quartos") inicializarQuartos();
if (paginaAtual === "experiencias") inicializarExperiencias();
if (paginaAtual === "reservas") inicializarReservas();
