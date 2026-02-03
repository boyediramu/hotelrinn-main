import { useState } from 'react';
import { Search, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { UserLayout } from '@/components/layout/UserLayout';
import { RoomCard } from '@/components/rooms/RoomCard';
import { useRooms } from '@/hooks/useRooms';

type RoomType = 'all' | 'standard' | 'deluxe';
type SortBy = 'price-asc' | 'price-desc' | 'capacity';

export default function Rooms() {
  const { data: rooms, isLoading } = useRooms();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<RoomType>('all');
  const [sortBy, setSortBy] = useState<SortBy>('price-asc');

  const filteredRooms = rooms
    ?.filter((room) => {
      const matchesSearch =
        room.room_number.toLowerCase().includes(search.toLowerCase()) ||
        room.description?.toLowerCase().includes(search.toLowerCase());
      const matchesType = typeFilter === 'all' || room.type === typeFilter;
      return matchesSearch && matchesType;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'capacity':
          return b.capacity - a.capacity;
        default:
          return 0;
      }
    });

  return (
    <UserLayout>
      {/* Header */}
      <section className="bg-primary py-16 pt-24">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-serif font-bold text-primary-foreground mb-4">
            Our Rooms
          </h1>
          <p className="text-primary-foreground/80 max-w-2xl">
            Discover our collection of elegantly designed rooms and suites,
            each offering a unique blend of comfort and luxury.
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="py-6 bg-card border-b border-border sticky top-16 z-40">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search rooms..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-4">
              <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as RoomType)}>
                <SelectTrigger className="w-40">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Room Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="deluxe">Deluxe</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortBy)}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Sort By" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="price-asc">Price: Low to High</SelectItem>
                  <SelectItem value="price-desc">Price: High to Low</SelectItem>
                  <SelectItem value="capacity">Capacity</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </section>

      {/* Room Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="card-elegant h-80 animate-pulse bg-muted" />
              ))}
            </div>
          ) : filteredRooms?.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg">
                No rooms found matching your criteria.
              </p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => {
                  setSearch('');
                  setTypeFilter('all');
                }}
              >
                Clear Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRooms?.map((room) => (
                <RoomCard
                  key={room.id}
                  id={room.id}
                  roomNumber={room.room_number}
                  type={room.type}
                  price={room.price}
                  description={room.description || ''}
                  imageUrl={room.image_url || '/placeholder.svg'}
                  capacity={room.capacity}
                  amenities={room.amenities}
                  status={room.status}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </UserLayout>
  );
}
