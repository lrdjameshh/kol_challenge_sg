import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => setLanguage(language === 'en' ? 'th' : 'en')}
      className="fixed top-4 right-4 z-50 bg-white/90 backdrop-blur-sm"
    >
      {language === 'en' ? '🇹🇭 ไทย' : '🇺🇸 EN'}
    </Button>
  );
}