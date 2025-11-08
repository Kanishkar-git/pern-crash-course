import { PaletteIcon } from "lucide-react";
import { THEMES } from "../constants";
import { useThemeStore } from "../store/useThemeStore";

function ThemeSelector() {
  const { theme, setTheme } = useThemeStore();

  const handleThemeChange = (themeName) => {
    setTheme(themeName);
    document.documentElement.setAttribute("data-theme", themeName); // ✅ apply theme globally
  };

  return (
    <div className="dropdown dropdown-end">
      {/* Dropdown trigger button */}
      <button tabIndex={0} className="btn btn-ghost btn-circle">
        <PaletteIcon className="size-5" />
      </button>

      {/* Dropdown menu */}
      <div
        tabIndex={0}
        className="dropdown-content mt-2 p-2 shadow-2xl bg-base-200
        backdrop-blur-xl rounded-2xl w-60 border border-base-content/10"
      >
        {THEMES.map((themeOption) => (
          <button
            key={themeOption.name}
            onClick={() => handleThemeChange(themeOption.name)}
            className={`
              w-full px-4 py-3 rounded-xl flex items-center gap-3 transition-colors
              ${
                theme === themeOption.name
                  ? "bg-primary/20 text-primary font-semibold"
                  : "hover:bg-base-content/10"
              }
            `}
          >
            <PaletteIcon className="size-4" />

            <span className="text-sm">{themeOption.label}</span>

            {/* Theme preview colors */}
            <div className="ml-auto flex gap-1">
              {themeOption.colors.map((color, i) => (
                <span
                  key={i}
                  className="size-3 rounded-full border border-black/10"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default ThemeSelector;
