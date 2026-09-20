"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import AddOrder from "@/components/ui/AddOrder";
import Home from "@/components/pages/Home";

export default function HomePage() {
  const [starter, setStarter] = useState(true);
  const [breakfast, setBreakfast] = useState(false);
  const [lunch, setLunch] = useState(false);
  const [supper, setSupper] = useState(false);
  const [deserts, setDeserts] = useState(false);
  const [beverages, setBeverages] = useState(false);

  return (
    <div className="pt-4 px-2">
      <Navbar />
      <div className="h-[91vh] flex flex-row justify-between">
        <div className="flex flex-row">
          <Sidebar />
          <div className="w-fit">
            <Home
              starter={starter}
              setStarter={setStarter}
              breakfast={breakfast}
              setBreakfast={setBreakfast}
              lunch={lunch}
              setLunch={setLunch}
              supper={supper}
              setSupper={setSupper}
              deserts={deserts}
              setDeserts={setDeserts}
              beverages={beverages}
              setBeverages={setBeverages}
            />
          </div>
        </div>
        <AddOrder />
      </div>
    </div>
  );
}
