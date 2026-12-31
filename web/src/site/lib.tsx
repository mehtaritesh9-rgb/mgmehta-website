import type {ReactNode} from 'react';
import {Button} from '@astryxdesign/core/Button';

export const WA = '919727771607';
export const wa = (text: string) => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
export const WA_HELLO = wa('Hi M.G. Mehta & Sons, I have a requirement.\nProduct: \nQuantity: \nReference photo: Yes / No');
export const WA_LOOPX = wa('Hi M.G. Mehta & Sons, please share the Loop-X drawcord catalogue and rate.\nDesign: \nLength: 56 inch / 40 inch\nQuantity: ');

/** An icon from the site's sprite, decorative beside its label. */
export const Icon = ({name}: {name: string}) => (
  <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><use href={'/assets/icons.svg?v=2#' + name} /></svg>
);

export type Btn = {href: string; text: string; external?: boolean; kind?: string; id?: string};

/** A link styled as an Astryx Button: primary is the red block, secondary the hairline block. */
export function Action({b, primary, size = 'lg'}: {b: Btn; primary?: boolean; size?: 'sm' | 'md' | 'lg'}) {
  const isWa = b.kind === 'wa' || b.href.startsWith('https://wa.me');
  const icon = isWa ? <Icon name="whatsapp" /> : b.href.startsWith('tel:') ? <Icon name="phone" /> : undefined;
  const ext = b.external || b.href.startsWith('http') ? {target: '_blank', rel: 'noopener'} : {};
  const id = b.id ? {id: b.id} : {};
  return <Button label={b.text} href={b.href} variant={primary ?? isWa ? 'primary' : 'secondary'} size={size} icon={icon} {...(ext as object)} {...(id as object)} />;
}

export const Html = ({html, as: Tag = 'p', className}: {html: string; as?: any; className?: string}) =>
  <Tag className={className} dangerouslySetInnerHTML={{__html: html}} />;

export const PRODUCTS: [string, string][] = [
  ['/labels', 'Labels'], ['/zippers', 'Zippers'], ['/drawcords', 'Loop-X drawcords'], ['/polyester-buttons', 'Polyester buttons'],
  ['/metal-buttons-rivets', 'Metal buttons and rivets'], ['/mens-laces', "Men's laces"], ['/elastic', 'Elastic'], ['/tapes', 'Tapes'],
  ['/tags', 'Tags and tag pins'], ['/heat-transfer-labels', 'DTF and heat transfer'], ['/keychains', 'Keychains'], ['/threads', 'Stitching thread'],
];
export type Children = {children?: ReactNode};
