"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import styles from "./page.module.css";
import {
  normalizeSearchText, searchWar, type SearchMode, type SearchState,
} from "./war-search";

const languages = {
  "pt-BR": {
    name: "Português", menu: ["Galeria", "Aprenda", "Participe", "Compras", "Apoie"],
    preferences: ["Tema", "Idioma", "Claro", "Escuro"], ad: "Publicidade",
    title: "Guerra de Clãs", subtitle: "Veja quem já fez as batalhas de hoje",
    searchTitle: "Encontre seu Clã ou jogador", searchHint: "Digite a tag do clã ou do jogador",
    search: "Buscar", scope: "Tipo de pesquisa", modes: { clan: "Clã", player: "Jogador" },
    today: "Hoje", clear: "Limpar", loading: "Buscando dados da guerra…",
    filter: "Filtrar jogador por nome ou tag", noMatches: "Nenhum jogador corresponde ao filtro.",
    noMembers: "Nenhum participante encontrado neste clã.",
    statuses: { completed: "Concluídas", inProgress: "Em andamento", pending: "Pendentes", training: "Dia de treino" },
    errors: {
      invalidTag: "Digite uma tag válida.", clanNotFound: "Clã não encontrado.",
      playerNotFound: "Jogador não encontrado.", playerWithoutClan: "O jogador não está em um clã.",
      noCurrentWar: "Nenhuma guerra atual encontrada para este clã.",
      busy: "A Supercell está temporariamente ocupada. Tente novamente em instantes.",
      failed: "Não foi possível consultar os dados. Tente novamente.",
    },
    battles: "Batalhas do Clã", columns: ["Jogador", "Feitas", "Faltam", "Status"],
    noBattles: "Os participantes aparecerão após a consulta.",
    chat: "Chat do Clã", noChat: "O chat ainda não está disponível.",
    message: "Digite uma mensagem...", send: "Enviar mensagem",
  },
  "en-US": {
    name: "English", menu: ["Gallery", "Learn", "Join", "Shop", "Support"],
    preferences: ["Theme", "Language", "Light", "Dark"], ad: "Advertising",
    title: "Clan Wars", subtitle: "See who has finished today's battles",
    searchTitle: "Find your clan or player", searchHint: "Enter the clan or player tag",
    search: "Search", scope: "Search type", modes: { clan: "Clan", player: "Player" },
    today: "Today", clear: "Clear", loading: "Loading war data…",
    filter: "Filter players by name or tag", noMatches: "No players match this filter.",
    noMembers: "No participants found in this clan.",
    statuses: { completed: "Completed", inProgress: "In progress", pending: "Pending", training: "Training day" },
    errors: {
      invalidTag: "Enter a valid tag.", clanNotFound: "Clan not found.",
      playerNotFound: "Player not found.", playerWithoutClan: "The player is not in a clan.",
      noCurrentWar: "No current war was found for this clan.",
      busy: "Supercell is temporarily busy. Try again shortly.",
      failed: "Could not load the data. Try again.",
    },
    battles: "Clan Battles", columns: ["Player", "Done", "Left", "Status"],
    noBattles: "Participants will appear after a search.",
    chat: "Clan Chat", noChat: "Chat is not available yet.",
    message: "Type a message...", send: "Send message",
  },
  "es-419": {
    name: "Español", menu: ["Galería", "Aprende", "Participa", "Compras", "Apoya"],
    preferences: ["Tema", "Idioma", "Claro", "Oscuro"], ad: "Publicidad",
    title: "Guerras de clanes", subtitle: "Mira quién ya completó las batallas de hoy",
    searchTitle: "Encuentra tu clan o jugador", searchHint: "Ingresa la etiqueta del clan o del jugador",
    search: "Buscar", scope: "Tipo de búsqueda", modes: { clan: "Clan", player: "Jugador" },
    today: "Hoy", clear: "Limpiar", loading: "Consultando los datos de guerra…",
    filter: "Filtrar por nombre o etiqueta", noMatches: "Ningún jugador coincide con el filtro.",
    noMembers: "No se encontraron participantes en este clan.",
    statuses: { completed: "Completadas", inProgress: "En curso", pending: "Pendientes", training: "Día de entrenamiento" },
    errors: {
      invalidTag: "Ingresa una etiqueta válida.", clanNotFound: "No se encontró el clan.",
      playerNotFound: "No se encontró al jugador.", playerWithoutClan: "El jugador no está en un clan.",
      noCurrentWar: "No se encontró una guerra actual para este clan.",
      busy: "Supercell está temporalmente ocupada. Inténtalo nuevamente en unos instantes.",
      failed: "No se pudieron consultar los datos. Inténtalo nuevamente.",
    },
    battles: "Batallas del clan", columns: ["Jugador", "Hechas", "Faltan", "Estado"],
    noBattles: "Los participantes aparecerán después de la búsqueda.",
    chat: "Chat del clan", noChat: "El chat aún no está disponible.",
    message: "Escribe un mensaje...", send: "Enviar mensaje",
  },
  "zh-CN": {
    name: "简体中文", menu: ["画廊", "了解", "参与", "购物", "支持"],
    preferences: ["主题", "语言", "浅色", "深色"], ad: "广告",
    title: "部落战", subtitle: "查看谁已完成今天的战斗",
    searchTitle: "查找部落或玩家", searchHint: "输入部落或玩家标签",
    search: "搜索", scope: "搜索类型", modes: { clan: "部落", player: "玩家" },
    today: "今天", clear: "清除", loading: "正在加载部落战数据…",
    filter: "按玩家姓名或标签筛选", noMatches: "没有符合筛选条件的玩家。",
    noMembers: "此部落没有参战玩家。",
    statuses: { completed: "已完成", inProgress: "进行中", pending: "待完成", training: "训练日" },
    errors: {
      invalidTag: "请输入有效的标签。", clanNotFound: "未找到部落。",
      playerNotFound: "未找到玩家。", playerWithoutClan: "此玩家未加入部落。",
      noCurrentWar: "此部落当前没有部落战。",
      busy: "Supercell 暂时繁忙，请稍后重试。",
      failed: "无法加载数据，请重试。",
    },
    battles: "部落战斗", columns: ["玩家", "已完成", "剩余", "状态"],
    noBattles: "搜索后将显示参战玩家。",
    chat: "部落聊天", noChat: "聊天功能尚未开放。",
    message: "输入消息…", send: "发送消息",
  },
};

type Language = keyof typeof languages;
type Theme = "light" | "dark";

const iconPaths = {
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19" /></>,
  moon: <path d="M20.8 15.2A9 9 0 0 1 8.8 3.2a9 9 0 1 0 12 12Z" />,
  globe: <><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" /></>,
  chevron: <path d="m6 9 6 6 6-6" />,
  search: <><circle cx="10.5" cy="10.5" r="5.5" /><path d="m15 15 5 5" /></>,
  battles: <path d="m14 16 6-6 1-7-7 1-4 4m-6 8 4 4m-6 2 4-4m10-2 4 4m2 2-4-4M3 3l1 7 9 9 4-4-7-11-7-1Z" />,
  chat: <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H4l1.8-3.3A7.5 7.5 0 1 1 20 11.5ZM9 12h.01m3.5 0h.01m3.5 0h.01" />,
  send: <><path d="m3 11 18-8-7 18-3.4-7.6L3 11Z" /><path d="m10.6 13.4 5-5" /></>,
  ad: <path d="M4 9h4l10-5v16l-10-5H4V9Zm4 6 2 5H7l-2-5m16-6 1-1m-1 7 1 1" />,
};

function Icon({ name }: { name: keyof typeof iconPaths }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {iconPaths[name]}
    </svg>
  );
}

function AdSpace({ side, label }: { side: "left" | "right"; label: string }) {
  return (
    <aside className={`${styles.ad} ${styles[side]}`} aria-label={label}>
      <Icon name="ad" />
      <p>{label}</p>
    </aside>
  );
}

export default function Home() {
  const [theme, setTheme] = useState<Theme>("light");
  const [language, setLanguage] = useState<Language>("pt-BR");
  const [today, setToday] = useState<Date | null>(null);
  const [mode, setMode] = useState<SearchMode>("clan");
  const [tag, setTag] = useState("");
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState<SearchState>({ kind: "idle" });
  const request = useRef<AbortController | null>(null);
  const tagInput = useRef<HTMLInputElement>(null);
  const copy = languages[language];
  const [themeLabel, languageLabel, lightLabel, darkLabel] = copy.preferences;
  const result = search.kind === "success" ? search.data : null;
  const filterText = normalizeSearchText(filter);
  const visibleMembers = result?.members.filter((member) =>
    normalizeSearchText(member.name).includes(filterText) ||
    normalizeSearchText(member.tag).includes(filterText),
  ) ?? [];
  const loading = search.kind === "loading";

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const updateDate = () => setToday(new Date());
    const frame = window.requestAnimationFrame(updateDate);
    const timer = window.setInterval(updateDate, 60_000);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearInterval(timer);
      request.current?.abort();
    };
  }, []);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setFilter("");
    setSearch({ kind: "loading" });

    try {
      const next = await searchWar(mode, tag, controller.signal);
      if (!controller.signal.aborted) setSearch(next);
    } catch {
      if (!controller.signal.aborted) setSearch({ kind: "error", error: "failed" });
    } finally {
      if (request.current === controller) request.current = null;
    }
  }

  function clearSearch() {
    request.current?.abort();
    setTag("");
    setFilter("");
    setSearch({ kind: "idle" });
    tagInput.current?.focus();
  }

  return (
    <div className={styles.page} data-theme={theme}>
      <div className={styles.shell}>
        <AdSpace side="left" label={copy.ad} />

        <div className={styles.content}>
          <nav className={styles.topBar}>
            <ul className={styles.menu}>
              <li><span aria-disabled="true">{copy.menu[0]}</span></li>
              <li><a href="#pesquisa">{copy.menu[1]}</a></li>
              <li><a href="#chat">{copy.menu[2]}</a></li>
              <li><span aria-disabled="true">{copy.menu[3]}</span></li>
              <li><span aria-disabled="true">{copy.menu[4]}</span></li>
            </ul>

            <div className={styles.preferences}>
              <label className={styles.preference} title={themeLabel}>
                <Icon name={theme === "light" ? "sun" : "moon"} />
                <Icon name="chevron" />
                <select aria-label={themeLabel} value={theme} onChange={(event) => setTheme(event.target.value as Theme)}>
                  <option value="light">{lightLabel}</option>
                  <option value="dark">{darkLabel}</option>
                </select>
              </label>

              <label className={styles.preference} title={languageLabel}>
                <Icon name="globe" />
                <Icon name="chevron" />
                <select aria-label={languageLabel} value={language} onChange={(event) => setLanguage(event.target.value as Language)}>
                  {Object.entries(languages).map(([code, item]) => (
                    <option key={code} value={code} lang={code}>{item.name}</option>
                  ))}
                </select>
              </label>
            </div>
          </nav>

          <header className={styles.header}>
            <Image className={styles.crown} src="/assets/crown-royale-original.webp"
              alt="" width={1374} height={1145} preload />
            <div className={styles.brand}>
              <h1>{copy.title}</h1>
              <p className={styles.subtitle}>{copy.subtitle}</p>
            </div>
          </header>

          <main className={styles.main}>
            <section id="pesquisa" className={styles.searchCard} aria-labelledby="search-title">
              <h2 id="search-title">{copy.searchTitle}</h2>

              <form className={styles.searchForm} onSubmit={handleSearch}>
                <div className={styles.searchMeta}>
                  <label htmlFor="royale-tag">{copy.searchHint}</label>
                  {today && (
                    <time dateTime={new Intl.DateTimeFormat("sv-SE").format(today)}>
                      {copy.today}, {new Intl.DateTimeFormat(language).format(today)}
                    </time>
                  )}
                </div>
                <div className={styles.searchRow}>
                  <select aria-label={copy.scope} value={mode} disabled={loading}
                    onChange={(event) => setMode(event.target.value as SearchMode)}>
                    <option value="clan">{copy.modes.clan}</option>
                    <option value="player">{copy.modes.player}</option>
                  </select>
                  <input id="royale-tag" name="tag" type="text" placeholder="#TAG"
                    ref={tagInput} value={tag} onChange={(event) => setTag(event.target.value)}
                    autoComplete="off" autoCapitalize="characters" spellCheck={false} required readOnly={loading} />
                  <button className={styles.primaryButton} type="submit" disabled={loading}>
                    <Icon name="search" />
                    {copy.search}
                  </button>
                </div>
                <div className={styles.searchActions}>
                  <p className={styles.feedback} role="status">
                    {loading && copy.loading}
                    {search.kind === "error" && copy.errors[search.error]}
                  </p>
                  {(tag || search.kind !== "idle") && (
                    <button type="button" className={styles.clearButton} onClick={clearSearch}>{copy.clear}</button>
                  )}
                </div>
              </form>
            </section>

            <div className={styles.panels}>
              <section className={styles.panel} aria-labelledby="battles-title" aria-busy={loading}>
                <h2 id="battles-title" className={styles.panelTitle}>
                  <span className={styles.panelIcon}><Icon name="battles" /></span>
                  {copy.battles}
                </h2>
                {result && (
                  <div className={styles.resultsHeader}>
                    <p><strong>{result.clan.name}</strong> <span>{result.clan.tag}</span></p>
                    {result.members.length > 0 && (
                      <input type="search" aria-label={copy.filter} placeholder={copy.filter}
                        value={filter} onChange={(event) => setFilter(event.target.value)} />
                    )}
                  </div>
                )}
                <div className={styles.tableViewport} tabIndex={visibleMembers.length > 5 ? 0 : undefined}
                  role="region" aria-labelledby="battles-title">
                  <table className={styles.battlesTable} aria-labelledby="battles-title">
                    <thead>
                      <tr>
                        {copy.columns.map((column) => <th key={column} scope="col">{column}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {visibleMembers.map((member) => (
                        <tr key={member.tag} className={styles.memberRow}
                          data-matched={member.tag === result?.searchedPlayerTag || undefined}>
                          <th scope="row">{member.name}<small>{member.tag}</small></th>
                          <td>{member.battlesDone}</td>
                          <td>{member.battlesMissing}</td>
                          <td>
                            <span className={styles.statusBadge} data-status={member.battleStatus}>
                              {copy.statuses[member.battleStatus]}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {visibleMembers.length === 0 && (
                        <tr>
                          <td colSpan={4} className={styles.emptyBattles}>
                            {loading ? copy.loading : result
                              ? (filterText ? copy.noMatches : copy.noMembers) : copy.noBattles}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              <section id="chat" className={`${styles.panel} ${styles.chat}`} aria-labelledby="chat-title">
                <h2 id="chat-title" className={styles.panelTitle}>
                  <span className={styles.panelIcon}><Icon name="chat" /></span>
                  {copy.chat}
                </h2>
                <div className={styles.emptyChat}>
                  <Icon name="chat" />
                  <p id="chat-status">{copy.noChat}</p>
                </div>
                <div className={styles.composer}>
                  <input type="text" aria-label={copy.message} aria-describedby="chat-status"
                    placeholder={copy.message} disabled />
                  <button className={styles.primaryButton} type="button" aria-label={copy.send} disabled>
                    <Icon name="send" />
                  </button>
                </div>
              </section>
            </div>
          </main>
        </div>

        <AdSpace side="right" label={copy.ad} />
      </div>
    </div>
  );
}
