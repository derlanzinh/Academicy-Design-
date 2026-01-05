"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import type { Category } from "@/lib/types"
import { Layers, FileImage, ImageIcon, Type, Puzzle, Grid3X3 } from "lucide-react"

interface CategoryFilterProps {
  categories: Category[]
  selectedCategory: string | null
  onSelectCategory: (slug: string | null) => void
}

const categoryIcons: Record<string, React.ReactNode> = {
  elementos: <Puzzle className="h-4 w-4" />,
  texturas: <Layers className="h-4 w-4" />,
  fundos: <ImageIcon className="h-4 w-4" />,
  fonts: <Type className="h-4 w-4" />,
  psds: <FileImage className="h-4 w-4" />,
}

export function CategoryFilter({ categories, selectedCategory, onSelectCategory }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant={selectedCategory === null ? "default" : "outline"}
        size="sm"
        onClick={() => onSelectCategory(null)}
        className="gap-2"
      >
        <Grid3X3 className="h-4 w-4" />
        Todos
      </Button>
      {categories.map((category) => (
        <Button
          key={category.id}
          variant={selectedCategory === category.slug ? "default" : "outline"}
          size="sm"
          onClick={() => onSelectCategory(category.slug)}
          className="gap-2"
        >
          {categoryIcons[category.slug] || <Layers className="h-4 w-4" />}
          {category.name}
        </Button>
      ))}
    </div>
  )
}
