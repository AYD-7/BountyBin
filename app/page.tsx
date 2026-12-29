import {
  ArrowRight,
  Trash,
  Recycle,
  Users,
  Coins,
  MapPin,
  ChevronRight,
  LucideIcon,
  Cloud,
  
} from "lucide-react";

import { Button } from "@/components/ui/button";

import Link from "next/link";

// components
const AnimatedGlobe = () => {
  return (
    <div className="relative h-32 w-32 mx-auto mb-8">
      {/* circle 1 (pulse)  */}
      <div className="absolute inset-0 rounded-full bg-green-500 opacity-20 animate-pulse" />

      {/* circle 2 (ping) */}
      <div className="absolute inset-2 rounded-full bg-green-400 opacity-40 animate-ping" />

      {/* circle 3 (spin) */}
      <div className="absolute inset-4 rounded-full bg-green-300 opacity-60 animate-spin" />

      {/* circle 4 (bounce) */}
      <div className="absolute inset-6 rounded-full bg-green-400 opacity-80 animate-bounce" />

      {/* logo */}
      <Trash className="absolute inset-0 m-auto h-16 w-16 text-green-600 animate-pulse" />
    </div>
  );
};

const FeatureCard = ({icon: Icon, title, description}: {icon:LucideIcon, title: string, description: string}) => {
  return (
    <div className="bg-white p-8  rounded-xl shadow-md hover:shadow-lg transition-all duration-300 ease-in-out flex flex-col text-center items-center w-[90%] md:w-full">
      {/* icon */}
      <div className="bg-green-100 p-4 rounded-full mb-6">
        <Icon className="h-8 w-8 text-green-600 " />
      </div>

      {/* title */}
      <h3 className="text-xl font-semibold mb-4 text-gray-800">{title}</h3>
      <p className="text-gray-600 leading-relaxed">{description}</p>
    </div>
  )
};

const ImpactCard = ({title, value, icon:Icon}: {title: string, value: string, icon: LucideIcon}) => {
  return (
    <div className="p-6 rounded-xl bg-gray-50 border border-gray-100 transition-all duration-300 ease-in-out hover:shadow-md">
      <Icon className="h-10 w-10 text-green-500 mb-4" />
      <p className="text-3xl font-bold text-gray-800">{value}</p>
      <h3 className="text-sm text-gray-600">{title}</h3>{" "}
    </div>
  )
};


const Page = () => {
  return (
    <div className="container mx-auto px-4 py-16">
      {/* hero */}
      <section aria-label="hero" className="text-center mb-20">
        <AnimatedGlobe />

        {/* headline */}
        <h1 className="font-bold text-6xl mb-6 text=gray-600 tracking-tight flex flex-col gap-1"> 
          <strong>BountyBin</strong> 
          <strong className="text-green-600">Waste Management</strong>
        </h1>

        {/* tagline */}
        <p className="text-xl text-gray-600 max-width-2xl mx-auto leading-relaxed mb-8">
          Join our community in making waste management more efficient and rewarding.
        </p>

        {/* cta */}
        <Button className={"text-white bg-green-600 hover:bg-green-700 text-lg py-6 px-10 rounded-md"}>
          <Link href="/report">Report Waste</Link>
        </Button>
      </section>

      {/* features */}
      <section aria-label="features" className="grid md:grid-cols-3 items-center justify-center gap-10 mb-20">
        <FeatureCard 
          icon={Trash}
          title="Eco-Friendly"
          description="We are committed to reducing waste and promoting sustainability"
        />

        <FeatureCard 
          icon={Coins}
          title="Earn Rewards"
          description="We are committed in reducing waste and promoting sustainability"
        />

        <FeatureCard 
          icon={Users}
          title="Community"
          description="We are committed in reducing waste and promoting sustainability"
        />
      </section>

      {/* impact */}
      <section aria-labelledby="impact" className="bg-white p-10 rounded-3xl shadow-lg mb-20 w-[95%] mx-auto md:w-full">
        <h2 id="impact" className="text-4xl text-center text-gray-800 font-bold mb-12">Our Impact</h2>

        {/* impact cards */}
        <div className="grid md:grid-cols-4 items-center justify-center gap-6 mb-20">
          <ImpactCard 
            title={"Waste Collected"}
            value={"20 KG"}
            icon={Recycle}
          />
          <ImpactCard 
            title={"Report Submitted"}
            value={"30"}
            icon={MapPin}
          />
          <ImpactCard 
            title={"Tokens Earned"}
            value={"200"}
            icon={Coins}
          />
          <ImpactCard 
            title={"CO2 Offset"}
            value={"50 KG"}
            icon={Cloud}
          />
        </div>
      </section>

    
    </div>
  );
};

export default Page;