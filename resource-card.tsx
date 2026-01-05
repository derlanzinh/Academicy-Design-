"use client"

import Image from "next/image"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Download, Eye } from "lucide-react"
import type { Resource } from "@/lib/types"
import Link from "next/link"

interface ResourceCardProps {
  resource: Resource
  onDownload?: () => void
}

export function ResourceCard({ resource, onDownload }: ResourceCardProps) {
  const categoryColors: Record<string, string> = {
    elementos: "bg-blue-500/10 text-blue-600 hover:bg-blue-500/20",
    texturas: "bg-green-500/10 text-green-600 hover:bg-green-500/20",
    fundos: "bg-purple-500/10 text-purple-600 hover:bg-purple-500/20",
    fonts: "bg-amber-500/10 text-amber-600 hover:bg-amber-500/20",
    psds: "bg-pink-500/10 text-pink-600 hover:bg-pink-500/20",
  }

  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 hover:-translate-y-1">
      <div className="relative aspect-video overflow-hidden bg-muted">
        <Image
          src={resource.preview_url || "/placeholder.svg?height=200&width=400&query=design resource preview"}
          alt={resource.title}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <Button asChild size="sm" variant="secondary" className="gap-2">
            <Link href={`/recursos/${resource.id}`}>
              <Eye className="h-4 w-4" />
              Ver
            </Link>
          </Button>
        </div>
      </div>
      <CardContent className="p-4">
        {resource.category && (
          <Badge variant="secondary" className={`mb-2 ${categoryColors[resource.category.slug] || ""}`}>
            {resource.category.name}
          </Badge>
        )}
        <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">
          {resource.title}
        </h3>
        {resource.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{resource.description}</p>
        )}
      </CardContent>
      <CardFooter className="p-4 pt-0 flex items-center justify-between">
        <span className="text-xs text-muted-foreground flex items-center gap-1">
          <Download className="h-3 w-3" />
          {resource.download_count} downloads
        </span>
        <Button asChild size="sm" className="gap-2 bg-primary hover:bg-primary/90" onClick={onDownload}>
          <Link href={`/recursos/${resource.id}`}>
            <Download className="h-4 w-4" />
            Baixar
          </Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
