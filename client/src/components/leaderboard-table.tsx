import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { User, Department } from "@shared/schema";

interface LeaderboardTableProps {
  data: User[] | Department[];
  type: "individual" | "team";
  title: string;
}

export default function LeaderboardTable({ data, type, title }: LeaderboardTableProps) {
  const getRankEmoji = (index: number) => {
    switch (index) {
      case 0: return "🥇";
      case 1: return "🥈";
      case 2: return "🥉";
      default: return index + 1;
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + "K";
    }
    return num.toString();
  };

  return (
    <Card className="shadow-lg overflow-hidden">
      <CardHeader className="bg-hungryhub-beige border-b">
        <CardTitle className="text-lg font-semibold text-hungryhub-dark">{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rank
                </TableHead>
                <TableHead className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {type === "individual" ? "Name" : "Team"}
                </TableHead>
                {type === "team" && (
                  <TableHead className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Members
                  </TableHead>
                )}
                <TableHead className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Posts
                </TableHead>
                <TableHead className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Views
                </TableHead>
                <TableHead className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Earnings
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="bg-white divide-y divide-gray-200">
              {data.map((item, index) => (
                <TableRow key={item.id} className={index === 0 ? "bg-yellow-50" : ""}>
                  <TableCell className="px-6 py-4 whitespace-nowrap text-2xl">
                    {getRankEmoji(index)}
                  </TableCell>
                  <TableCell className="px-6 py-4 whitespace-nowrap">
                    {type === "individual" ? (
                      <div className="flex items-center">
                        <img 
                          src={`https://images.unsplash.com/photo-${index % 2 === 0 ? '1559181567-c3190ca9959b' : '1507003211169-0a1dd7228f2d'}?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200`} 
                          alt={(item as User).name}
                          className="w-10 h-10 rounded-full object-cover mr-3"
                        />
                        <div>
                          <div className="font-semibold">{(item as User).name}</div>
                          <div className="text-sm text-gray-600">{(item as User).department}</div>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="font-semibold text-hungryhub-dark">{item.name}</div>
                        {index === 0 && (
                          <div className="text-sm text-gray-600">Department of the Month! 🎉</div>
                        )}
                      </div>
                    )}
                  </TableCell>
                  {type === "team" && (
                    <TableCell className="px-6 py-4 whitespace-nowrap">
                      {(item as Department).memberCount}
                    </TableCell>
                  )}
                  <TableCell className="px-6 py-4 whitespace-nowrap font-semibold">
                    {item.totalPosts}
                  </TableCell>
                  <TableCell className="px-6 py-4 whitespace-nowrap">
                    {formatNumber(item.totalViews)}
                  </TableCell>
                  <TableCell className="px-6 py-4 whitespace-nowrap font-semibold text-hungryhub-red">
                    ฿{item.totalEarnings}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
