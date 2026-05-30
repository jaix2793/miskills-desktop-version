import { Search, Loader2, AlertCircle } from "lucide-react"
import { useAsyncDebouncedCallback } from "@tanstack/react-pacer/async-debouncer"
import { userService } from "@/services/user.service"
import { useState, useRef } from "react"
import { useNavigate } from "react-router"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"

type User = {
    _id: string
    name: string
    username?: string
    avatar?: string
}

const AppHeader = () => {
    const navigate = useNavigate()
    const [query, setQuery] = useState("")
    const [results, setResults] = useState<User[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [openDropdown, setOpenDropdown] = useState(false)
    const wrapperRef = useRef<HTMLDivElement>(null)

    const handleSearch = useAsyncDebouncedCallback(
        async (searchText: string) => {
            if (!searchText.trim()) {
                setResults([])
                setOpenDropdown(false)
                return []
            }

            setIsLoading(true)
            setError(null)

            try {
                const response = await userService.searchUsers(searchText)

                setResults(response.data?.users || [])
                setOpenDropdown(true)

                return response.data?.users || []
            } catch (err) {
                const errorMessage =
                    err instanceof Error ? err.message : "Unknown error"

                setError(errorMessage)
                setResults([])
                setOpenDropdown(true)

                throw err
            } finally {
                setIsLoading(false)
            }
        },

        {
            wait: 500,
        }
    )

    const handleInputChange = (value: string) => {
        setQuery(value)
        handleSearch(value)
    }

    const goToProfile = (id: string) => {
        setOpenDropdown(false)
        setQuery("")
        navigate(`/student/profile?i=${id}`)
    }

    const goToSearchPage = () => {
        if (!query.trim()) return
        setOpenDropdown(false)
        navigate(`/search?q=${encodeURIComponent(query)}`)
    }

    return (
        <header className="w-full border-b border-white/10 flex justify-center items-center py-2">
            <div className="relative flex w-[420px] items-center group focus-within:border-violet-500/60">
                {/* Search Icon */}
                <span
                    className="flex justify-center items-center
                    bg-white/5 border border-white/10 border-r-0
                    rounded-l-[8px] pl-3 pr-1 h-11
                    group-focus-within:border-violet-500/60 transition-colors"
                >
                    <Search className="size-5 text-white/60" />
                </span>

                {/* Input */}
                <input
                    value={query}
                    onChange={(e) => handleInputChange(e.target.value)}
                    onFocus={() => query && setOpenDropdown(true)}
                    placeholder="Search users by name"
                    className="flex-1 h-11 px-3 rounded-r-[8px] bg-white/5
                    border border-l-0 border-white/10
                    text-white placeholder:text-white/40 outline-none
                    group-focus-within:border-violet-500/60 transition-colors"
                />

                {/* Dropdown */}
                {openDropdown && (
                    <div className="absolute top-13 left-0 w-full bg-[#121212] border border-white/20 rounded-[8px] shadow-2xl overflow-hidden z-50 backdrop-blur-xl">
                        {/* Loading */}
                        {isLoading && (
                            <div className="p-4 flex items-center gap-2 text-sm text-white/70">
                                <Loader2 className="size-4 animate-spin" />
                                Searching...
                            </div>
                        )}

                        {/* Error */}
                        {!isLoading && error && (
                            <div className="p-4 flex items-center gap-2 text-sm text-red-400">
                                <AlertCircle className="size-4" />
                                {error}
                            </div>
                        )}

                        {/* Results */}
                        {!isLoading && !error && results.length > 0 && (
                            <>
                                {results.slice(0, 5).map((user) => (
                                    <button
                                        key={user._id}
                                        onClick={() => goToProfile(user._id)}
                                        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-white/5 transition text-left"
                                    >
                                        <Avatar className="h-8 w-8 rounded-lg">
                                            <AvatarImage src={user?.avatar && `${import.meta.env.VITE_BACKEND_BASE_URL}${user.avatar}`} alt={user?.name} className="rounded-full" />
                                            <AvatarFallback className="rounded-full text-xl">{user?.name?.slice(0, 1).toUpperCase()}</AvatarFallback>
                                        </Avatar>

                                        <div className="flex flex-col">
                                            <span className="text-sm text-white font-medium">
                                                {user.name}
                                            </span>

                                            {user.username && (
                                                <span className="text-xs text-white/50">
                                                    @{user.username}
                                                </span>
                                            )}
                                        </div>
                                    </button>
                                ))}

                                {/* See all */}
                                <button
                                    onClick={goToSearchPage}
                                    className="w-full border-t border-white/10 px-4 py-3 text-sm font-medium text-violet-400 hover:bg-white/5 transition"
                                >
                                    See all results for "{query}"
                                </button>
                            </>
                        )}

                        {/* No Result */}
                        {!isLoading &&
                            !error &&
                            query &&
                            results.length === 0 && (
                                <div className="p-4 text-sm text-white/50">
                                    No users found
                                </div>
                            )}
                    </div>
                )}
            </div>
        </header>
    )
}

export default AppHeader