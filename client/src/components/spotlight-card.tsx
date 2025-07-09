import { Card, CardContent } from "@/components/ui/card";

interface SpotlightCardProps {
  title: string;
  emoji: string;
  person: {
    name: string;
    department: string;
    achievement: string;
    avatar: string;
  };
}

export default function SpotlightCard({ title, emoji, person }: SpotlightCardProps) {
  return (
    <Card className="shadow-lg">
      <CardContent className="p-6">
        <div className="flex items-center mb-4">
          <span className="text-2xl mr-3">{emoji}</span>
          <h4 className="font-semibold text-hungryhub-dark">{title}</h4>
        </div>
        <div className="flex items-center mb-3">
          <img 
            src={person.avatar} 
            alt={person.name}
            className="w-12 h-12 rounded-full object-cover mr-3"
          />
          <div>
            <p className="font-semibold">{person.name}</p>
            <p className="text-sm text-gray-600">{person.department}</p>
          </div>
        </div>
        <p className="text-sm text-gray-600">{person.achievement}</p>
      </CardContent>
    </Card>
  );
}
