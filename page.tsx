"use client"

import type React from "react"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { createClient } from "@/lib/supabase/client"
import { useEffect, useState } from "react"
import type { User as SupabaseUser } from "@supabase/supabase-js"
import type { Category, Resource, Download, SiteVisit, LoginHistory, User } from "@/lib/types"
import { Upload, Users, DownloadIcon, Eye, Plus, Loader2, Check, Trash2, Shield } from "lucide-react"
import { useRouter } from "next/navigation"

export default function AdminPage() {
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [resources, setResources] = useState<Resource[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [downloads, setDownloads] = useState<Download[]>([])
  const [visits, setVisits] = useState<SiteVisit[]>([])
  const [logins, setLogins] = useState<LoginHistory[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  // Form state
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [previewUrl, setPreviewUrl] = useState("")
  const [fileUrl, setFileUrl] = useState("")
  const [fileType, setFileType] = useState("")
  const [fileSize, setFileSize] = useState("")

  useEffect(() => {
    const fetchData = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setUser(user)

      const admin = user?.user_metadata?.is_admin || false
      setIsAdmin(admin)

      if (!admin) {
        router.push("/dashboard")
        return
      }

      // Fetch all data for admin
      const [categoriesRes, resourcesRes, usersRes, downloadsRes, visitsRes, loginsRes] = await Promise.all([
        supabase.from("categories").select("*").order("name"),
        supabase.from("resources").select("*, category:categories(*)").order("created_at", { ascending: false }),
        supabase.from("users").select("*").order("created_at", { ascending: false }),
        supabase
          .from("downloads")
          .select("*, resource:resources(*), user:users(*)")
          .order("downloaded_at", { ascending: false })
          .limit(50),
        supabase.from("site_visits").select("*, user:users(*)").order("visited_at", { ascending: false }).limit(50),
        supabase.from("login_history").select("*, user:users(*)").order("logged_in_at", { ascending: false }).limit(50),
      ])

      if (categoriesRes.data) setCategories(categoriesRes.data)
      if (resourcesRes.data) setResources(resourcesRes.data)
      if (usersRes.data) setUsers(usersRes.data)
      if (downloadsRes.data) setDownloads(downloadsRes.data)
      if (visitsRes.data) setVisits(visitsRes.data)
      if (loginsRes.data) setLogins(loginsRes.data)

      setIsLoading(false)
    }

    fetchData()
  }, [supabase, router])

  const handleUploadResource = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsUploading(true)
    setUploadSuccess(false)

    const { error } = await supabase.from("resources").insert({
      title,
      description,
      category_id: categoryId || null,
      preview_url: previewUrl,
      file_url: fileUrl,
      file_type: fileType || null,
      file_size: fileSize ? Number.parseInt(fileSize) : null,
      uploaded_by: user?.id,
      is_approved: true,
    })

    if (!error) {
      setUploadSuccess(true)
      setTitle("")
      setDescription("")
      setCategoryId("")
      setPreviewUrl("")
      setFileUrl("")
      setFileType("")
      setFileSize("")

      // Refresh resources
      const { data } = await supabase
        .from("resources")
        .select("*, category:categories(*)")
        .order("created_at", { ascending: false })
      if (data) setResources(data)
    }

    setIsUploading(false)
  }

  const handleDeleteResource = async (resourceId: string) => {
    if (!confirm("Tem certeza que deseja excluir este recurso?")) return

    await supabase.from("resources").delete().eq("id", resourceId)
    setResources(resources.filter((r) => r.id !== resourceId))
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    )
  }

  if (!isAdmin) {
    return null
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1 py-8 bg-muted/30">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Painel Admin</h1>
              <p className="text-muted-foreground">Gerencie recursos, usuários e analytics</p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <Users className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{users.length}</p>
                  <p className="text-xs text-muted-foreground">Usuários</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                  <Upload className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{resources.length}</p>
                  <p className="text-xs text-muted-foreground">Recursos</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="h-10 w-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                  <DownloadIcon className="h-5 w-5 text-purple-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{downloads.length}</p>
                  <p className="text-xs text-muted-foreground">Downloads</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                  <Eye className="h-5 w-5 text-amber-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{visits.length}</p>
                  <p className="text-xs text-muted-foreground">Visitas</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="upload" className="space-y-6">
            <TabsList className="grid w-full max-w-lg grid-cols-4">
              <TabsTrigger value="upload">Upload</TabsTrigger>
              <TabsTrigger value="resources">Recursos</TabsTrigger>
              <TabsTrigger value="users">Usuários</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            {/* Upload Tab */}
            <TabsContent value="upload">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="h-5 w-5" />
                    Adicionar Novo Recurso
                  </CardTitle>
                  <CardDescription>Preencha os dados para adicionar um novo recurso à biblioteca</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleUploadResource} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="title">Título *</Label>
                        <Input
                          id="title"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="Nome do recurso"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="category">Categoria</Label>
                        <Select value={categoryId} onValueChange={setCategoryId}>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione uma categoria" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((cat) => (
                              <SelectItem key={cat.id} value={cat.id}>
                                {cat.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Descrição</Label>
                      <Textarea
                        id="description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Descreva o recurso..."
                        rows={3}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="previewUrl">URL da Imagem Preview *</Label>
                        <Input
                          id="previewUrl"
                          value={previewUrl}
                          onChange={(e) => setPreviewUrl(e.target.value)}
                          placeholder="https://..."
                          type="url"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="fileUrl">URL do Arquivo *</Label>
                        <Input
                          id="fileUrl"
                          value={fileUrl}
                          onChange={(e) => setFileUrl(e.target.value)}
                          placeholder="https://..."
                          type="url"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="fileType">Tipo do Arquivo</Label>
                        <Input
                          id="fileType"
                          value={fileType}
                          onChange={(e) => setFileType(e.target.value)}
                          placeholder="Ex: PSD, ZIP, TTF"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="fileSize">Tamanho (bytes)</Label>
                        <Input
                          id="fileSize"
                          value={fileSize}
                          onChange={(e) => setFileSize(e.target.value)}
                          placeholder="Ex: 1048576"
                          type="number"
                        />
                      </div>
                    </div>

                    {uploadSuccess && (
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 text-green-600">
                        <Check className="h-4 w-4" />
                        Recurso adicionado com sucesso!
                      </div>
                    )}

                    <Button type="submit" disabled={isUploading} className="w-full md:w-auto">
                      {isUploading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Enviando...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4 mr-2" />
                          Adicionar Recurso
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Resources Tab */}
            <TabsContent value="resources">
              <Card>
                <CardHeader>
                  <CardTitle>Recursos ({resources.length})</CardTitle>
                  <CardDescription>Todos os recursos da plataforma</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-[600px] overflow-y-auto">
                    {resources.map((resource) => (
                      <div
                        key={resource.id}
                        className="flex items-center gap-4 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                      >
                        <div className="h-12 w-12 rounded-lg bg-background overflow-hidden flex-shrink-0">
                          <img
                            src={resource.preview_url || "/placeholder.svg?height=48&width=48&query=resource"}
                            alt={resource.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{resource.title}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{resource.category?.name || "Sem categoria"}</span>
                            <span>•</span>
                            <span>{resource.download_count} downloads</span>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleDeleteResource(resource.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Users Tab */}
            <TabsContent value="users">
              <Card>
                <CardHeader>
                  <CardTitle>Usuários ({users.length})</CardTitle>
                  <CardDescription>Todos os usuários cadastrados</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-[600px] overflow-y-auto">
                    {users.map((u) => (
                      <div key={u.id} className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          {u.discord_avatar ? (
                            <img
                              src={u.discord_avatar || "/placeholder.svg"}
                              alt={u.discord_username}
                              className="h-full w-full rounded-full object-cover"
                            />
                          ) : (
                            <Users className="h-5 w-5 text-primary" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium truncate">{u.discord_username}</p>
                            {u.is_admin && (
                              <span className="px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary">Admin</span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                        <div className="text-right text-xs text-muted-foreground">
                          <p>Criado em</p>
                          <p>{formatDate(u.created_at)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Analytics Tab */}
            <TabsContent value="analytics">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Downloads */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <DownloadIcon className="h-5 w-5" />
                      Downloads Recentes
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 max-h-[400px] overflow-y-auto">
                      {downloads.map((download) => (
                        <div key={download.id} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50 text-sm">
                          <DownloadIcon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="truncate">{download.resource?.title || "Recurso removido"}</p>
                            <p className="text-xs text-muted-foreground">
                              {download.user?.discord_username || "Anônimo"} • {formatDate(download.downloaded_at)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Logins */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      Logins Recentes
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 max-h-[400px] overflow-y-auto">
                      {logins.map((login) => (
                        <div key={login.id} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50 text-sm">
                          <Users className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="truncate">{login.user?.discord_username || "Usuário"}</p>
                            <p className="text-xs text-muted-foreground">{formatDate(login.logged_in_at)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Site Visits */}
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Eye className="h-5 w-5" />
                      Visitas Recentes
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 max-h-[300px] overflow-y-auto">
                      {visits.map((visit) => (
                        <div key={visit.id} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50 text-sm">
                          <Eye className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="truncate">{visit.page_visited || "/"}</p>
                            <p className="text-xs text-muted-foreground">
                              {visit.user?.discord_username || "Visitante"} • {formatDate(visit.visited_at)}
                            </p>
                          </div>
                          <span className="text-xs text-muted-foreground truncate max-w-[150px]">
                            {visit.ip_address}
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  )
}
