'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useLanguage } from './context/LanguageContext';
import Icon from './components/Icons';
import Portrait from './components/Portrait';

export default function Home() {
  const { language } = useLanguage();
  const ja = language === 'ja';
  const pages = [
    { href: '/about/', title: ja ? '自己紹介と技術' : 'About & skills', detail: 'Java / Paper / Spigot' },
    { href: '/servers/', title: ja ? 'サーバーでの活動' : 'Server projects', detail: 'GankMC / LzPvP / 日ノ本鯖' },
    { href: '/play/', title: ja ? 'ミニゲーム' : 'Mini games', detail: ja ? 'サングラス集め / メガネDino / TARGET RUSH' : 'Sunglasses / Glasses Run / TARGET RUSH' },
    { href: '/news/', title: ja ? 'お知らせ' : 'News', detail: ja ? 'サイトの更新情報' : 'Site updates' },
  ];

  return <>
    <section className="street-poster" aria-labelledby="hero-title">
      <div className="poster-inner content-width">
        <div className="poster-copy">
          <p className="poster-domain">HANYUU.LOL</p>
          <h1 id="hero-title">humisan<span>.</span></h1>
          <p className="poster-description">{ja ? 'Java開発とMinecraftサーバー運営' : 'Java development & Minecraft server operations'}</p>
          <div className="poster-actions">
            <Link href="/servers/">{ja ? 'サーバーでの活動' : 'Server projects'}<Icon name="arrow" /></Link>
            <Link href="/play/">{ja ? 'ミニゲーム' : 'Mini games'}<Icon name="arrow" /></Link>
          </div>
        </div>
        <Portrait />
      </div>
    </section>
    <section className="home-directory content-width" aria-labelledby="explore-title">
      <h2 id="explore-title">{ja ? '活動と好きなもの' : 'Work & interests'}</h2>
      <div className="directory-layout">
        <ul className="directory-list">
          {pages.map(page => <li key={page.href}><Link href={page.href}>
            <div><h3>{page.title}</h3><p>{page.detail}</p></div><Icon name="arrow" />
          </Link></li>)}
        </ul>
        <Link href="/about/#music" className="directory-music">
          <Image src="/tens-unique.png" alt="" width={486} height={486} sizes="132px" />
          <div><p className="section-label">{ja ? '好きなアーティスト' : 'Favorite artist'}</p><h3>TEN&apos;S UNIQUE</h3><p>WALK / OMOIDE</p></div>
          <Icon name="arrow" />
        </Link>
      </div>
    </section>
  </>;
}
