import { Link } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
export default function About() {
  useSEO('About Us | ChocoDelight', 'The story of ChocoDelight – handcrafted chocolates made with ethically sourced cocoa.');
  const vals = [['🌱', 'Ethically Sourced', 'We buy cocoa directly from farms that pay fair prices.'], ['👩‍🍳', 'Handcrafted', 'Small batches, finished by hand by our chocolatiers.'], ['🎁', 'Made to Gift', 'Premium packaging for every celebration.']];
  return (
    <div className="container-x py-14">
      <h1 className="text-center text-4xl font-bold">About ChocoDelight</h1>
      <p className="mx-auto mt-4 max-w-2xl text-center text-cocoa">We started in a tiny home kitchen with a love for real chocolate. Today we craft truffles, bars, gift boxes and hampers that bring people together — from birthdays to boardrooms.</p>
      <div className="mt-10 grid gap-6 md:grid-cols-3">{vals.map(([e, t, d]) => <div key={t} className="card p-6 text-center"><div className="text-4xl">{e}</div><h3 className="mt-2 text-xl">{t}</h3><p className="mt-1 text-sm text-cocoa">{d}</p></div>)}</div>
      <div className="mt-10 text-center"><Link to="/shop" className="btn-primary">Explore our chocolates</Link></div>
    </div>
  );
}
