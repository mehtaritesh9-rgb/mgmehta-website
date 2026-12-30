import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Action, Btn, Html} from './lib';

type Img = {src: string; alt: string; w?: string; h?: string; cls?: string; style?: string} | null;
type Block =
  | {type: 'head'; label?: string; h2: string; h2id?: string; paras: string[]}
  | {type: 'rows'; items: {img: Img; icon?: string; h3: string; h3href?: string; p: string; link: Btn | null}[]}
  | {type: 'faq'; items: {q: string; a: string}[]}
  | {type: 'chips'; links: Btn[]}
  | {type: 'steps'; items: {h3: string; p: string}[]}
  | {type: 'cells'; items: {href?: string; external?: boolean; img: Img; h3: string; p: string; cta: string}[]}
  | {type: 'gallery'; imgs: NonNullable<Img>[]}
  | {type: 'cta'; h2: string; h2id?: string; p?: string; buttons: Btn[]}
  | {type: 'prose'; html: string}
  | {type: 'buttons'; buttons: Btn[]}
  | {type: 'p'; html: string}
  | {type: 'h'; level: number; text: string; id?: string}
  | {type: 'label'; text: string}
  | {type: 'raw'; html: string};
export type PageData = {
  file: string; head: string;
  hero: null | {crumbs: {text: string; href: string | null}[]; h1: string; lede: string; buttons: Btn[];
    panel: null | {label: string; items: {text: string; more: boolean}[]; p: string; logo: Img}};
  sections: {id?: string; labelledby?: string; ariaLabel?: string; tone: string; blocks: Block[]}[];
};

const style = (s?: string) => s ? Object.fromEntries(s.split(';').filter(Boolean).map((d) => { const [k, ...v] = d.split(':'); return [k.trim().startsWith('--') ? k.trim() : k.trim().replace(/-([a-z])/g, (_, c) => c.toUpperCase()), v.join(':').trim()]; })) : undefined;
const Picture = ({img}: {img: NonNullable<Img>}) => <img src={img.src} alt={img.alt} loading="lazy" width={img.w ? +img.w : undefined} height={img.h ? +img.h : undefined} className={img.cls || undefined} style={img.cls?.includes('is-cropped') ? style(img.style) : undefined} />;

function PageHero({hero}: {hero: NonNullable<PageData['hero']>}) {
  return (
    <section className="page-hero" aria-labelledby="page-title">
      <div className="container page-hero-grid">
        <VStack gap={5}>
          <ol className="crumbs">{hero.crumbs.map((c) => <li key={c.text} aria-current={c.href ? undefined : 'page'}>{c.href ? <a href={c.href}>{c.text}</a> : c.text}</li>)}</ol>
          <Heading level={1} id="page-title" className="display-s">{hero.h1}</Heading>
          <Html html={hero.lede} className="lead" />
          <HStack gap={2} wrap="wrap">{hero.buttons.map((b, i) => <Action key={b.href} b={b} primary={i === 0} />)}</HStack>
        </VStack>
        {hero.panel && (
          <aside className="supply" aria-label={hero.panel.label || 'What we supply'}>
            {hero.panel.logo && <img className="supply-logo" src={hero.panel.logo.src.replace('/logo.svg', '/logo-white.svg')} alt={hero.panel.logo.alt} width={240} height={64} />}
            <Text as="p" className="supply-label" color="secondary">{hero.panel.label || 'What we supply'}</Text>
            <ul>{hero.panel.items.map((it) => <li key={it.text} className={it.more ? 'more' : undefined}>{it.text}</li>)}</ul>
            {hero.panel.p && <Text as="p" color="secondary">{hero.panel.p}</Text>}
          </aside>
        )}
      </div>
    </section>
  );
}

function Blocks({blocks}: {blocks: Block[]}) {
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    switch (b.type) {
      case 'head': // the eyebrow label is dropped: the heading already says it
        out.push(<div key={i} className="head-split"><Heading level={2} id={b.h2id}>{b.h2}</Heading><VStack gap={3}>{b.paras.map((p, k) => <Html key={k} html={p} className={k === 0 ? 'lead' : undefined} />)}</VStack></div>);
        break;
      case 'rows':
        out.push(<ul key={i} className="rows">{b.items.map((r) => (
          <li key={r.h3} className="row">
            <span className={'thumb' + (r.img?.cls?.includes('is-cropped') ? ' is-photo' : '')}>{r.img ? <Picture img={r.img} /> : r.icon ? <svg viewBox="0 0 40 40" aria-hidden="true"><use href={r.icon} /></svg> : null}</span>
            <VStack gap={1}><Heading level={3}>{r.h3href ? <a href={r.h3href}>{r.h3}</a> : r.h3}</Heading><Html html={r.p} /></VStack>
            {r.link && <Action b={{...r.link, text: r.link.text}} primary={false} size="md" />}
          </li>))}</ul>);
        break;
      case 'faq':
        out.push(<div key={i} className="faq">{b.items.map((f, k) => <details key={f.q} open={k === 0}><summary>{f.q}</summary><Html html={f.a} /></details>)}</div>);
        break;
      case 'chips':
        out.push(<ul key={i} className="chips">{b.links.map((l) => <li key={l.href}><a className="chip" href={l.href}>{l.text}</a></li>)}</ul>);
        break;
      case 'steps':
        out.push(<ol key={i} className="steps">{b.items.map((s) => <li key={s.h3}><Heading level={3}>{s.h3}</Heading><Html html={s.p} /></li>)}</ol>);
        break;
      case 'cells':
        out.push(<ul key={i} className="cells">{b.items.map((c) => (
          <li key={c.h3}><a className="cell" href={c.href} {...(c.external ? {target: '_blank', rel: 'noopener'} : {})}>
            {c.img && <Picture img={c.img} />}<Heading level={3}>{c.h3}</Heading><Html html={c.p} />{c.cta && <span className="text-link">{c.cta}</span>}</a></li>))}</ul>);
        break;
      case 'gallery':
        out.push(<ul key={i} className="tiles tiles-6">{b.imgs.map((im, k) => <li key={k}><Picture img={im} /></li>)}</ul>);
        break;
      case 'cta':
        out.push(<div key={i} className="cta"><VStack gap={4}><Heading level={2} id={b.h2id}>{b.h2}</Heading>{b.p && <Html html={b.p} className="lead" />}</VStack>
          <HStack gap={2} wrap="wrap">{b.buttons.map((x) => <Action key={x.href} b={x} primary={x.kind === 'wa'} />)}</HStack></div>);
        break;
      case 'prose':
        out.push(<div key={i} className="prose" dangerouslySetInnerHTML={{__html: b.html.replace(/<span class="label">([^<]*)<\/span>/, '<p class="meta">$1</p>').replace(/ style="[^"]*"/g, '')}} />);
        break;
      case 'buttons':
        out.push(<HStack key={i} gap={2} wrap="wrap">{b.buttons.map((x) => <Action key={x.href} b={x} primary={x.kind === 'wa'} />)}</HStack>);
        break;
      case 'p': out.push(<Html key={i} html={b.html} className="lead" />); break;
      case 'h': out.push(<Heading key={i} level={b.level as 1} id={b.id || undefined} className={b.level === 1 ? 'display-s' : undefined}>{b.text}</Heading>); break;
      case 'label': out.push(<Text key={i} as="p" className="meta" color="secondary">{b.text}</Text>); break;
      case 'raw': out.push(<div key={i} dangerouslySetInnerHTML={{__html: b.html}} />); break;
    }
  }
  return <>{out}</>;
}

export function Page({data}: {data: PageData}) {
  return (
    <main id="main">
      {data.hero && <PageHero hero={data.hero} />}
      {data.sections.map((s, i) => {
        const kinds = s.blocks.map((b) => b.type);
        const split = kinds.includes('faq');
        const tone = (kinds.includes('cta') ? 'section cta-band' : s.tone === 'surface' ? 'section band' : 'section') + (kinds.join() === 'head,chips' ? ' more' : '');
        return (
          <section key={i} className={tone + (data.hero ? '' : ' plain-page')} id={s.id} aria-labelledby={s.labelledby} aria-label={s.ariaLabel}>
            <div className={'container' + (split ? ' split faq-split' : '')}>
              {split ? (<><VStack gap={4}><Blocks blocks={s.blocks.filter((b) => b.type !== 'faq')} /></VStack><Blocks blocks={s.blocks.filter((b) => b.type === 'faq')} /></>) : <Blocks blocks={s.blocks} />}
            </div>
          </section>
        );
      })}
    </main>
  );
}
