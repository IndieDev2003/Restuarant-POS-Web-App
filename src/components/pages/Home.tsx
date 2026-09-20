"use client";

import { useState } from "react";
import Meal from "@/components/modals/Meal";

interface HomeProps {
  starter: boolean;
  setStarter: (value: boolean) => void;
  breakfast: boolean;
  setBreakfast: (value: boolean) => void;
  lunch: boolean;
  setLunch: (value: boolean) => void;
  supper: boolean;
  setSupper: (value: boolean) => void;
  deserts: boolean;
  setDeserts: (value: boolean) => void;
  beverages: boolean;
  setBeverages: (value: boolean) => void;
}

export default function Home({
  starter,
  setStarter,
  breakfast,
  setBreakfast,
  lunch,
  setLunch,
  supper,
  setSupper,
  deserts,
  setDeserts,
  beverages,
  setBeverages,
}: HomeProps) {
  const categories = [
    { name: "Starters", state: starter, setState: setStarter },
    { name: "Breakfast", state: breakfast, setState: setBreakfast },
    { name: "Lunch", state: lunch, setState: setLunch },
    { name: "Supper", state: supper, setState: setSupper },
    { name: "Desserts", state: deserts, setState: setDeserts },
    { name: "Beverages", state: beverages, setState: setBeverages },
  ];

  const handleCategoryClick = (category: string) => {
    categories.forEach(({ setState }) => setState(false));
    const selectedCategory = categories.find((c) => c.name === category);
    if (selectedCategory) {
      selectedCategory.setState(true);
    }
  };

  return (
    <div className="flex w-full justify-between overflow-y-hidden">
      {/* Recipes */}
      <div className="px-3 min-w-fit shadow-lg">
        {/* Meals Category */}
        <div className="flex flex-row gap-3 mt-2 ml-2">
          {categories.map((category) => (
            <button
              key={category.name}
              onClick={() => handleCategoryClick(category.name)}
              className={`${category.state ? "active" : ""} cursor-pointer px-3 py-1 border shadow-md drop-shadow-md rounded-lg`}
            >
              {category.name}
            </button>
          ))}
        </div>
        {/* Meals */}
        <div className="max-h-[82vh] my-2 mx-2 grid grid-cols-5 gap-2 overflow-y-scroll relative">
          {Array.from({ length: 30 }).map((_, index) => (
            <Meal key={index} />
          ))}
        </div>
      </div>
    </div>
  );
}
