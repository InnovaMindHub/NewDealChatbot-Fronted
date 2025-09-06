import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				
				'css-orange': {
					DEFAULT: 'hsl(var(--css-orange))',
					dark: 'hsl(var(--css-orange-dark))',
					light: 'hsl(var(--css-orange-light))',
				},
				'css-red': {
					DEFAULT: 'hsl(var(--css-red))',
					dark: 'hsl(var(--css-red-dark))',
				},
				'css-blue': {
					DEFAULT: 'hsl(var(--css-blue))',
					dark: 'hsl(var(--css-blue-dark))',
				},
				
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				},
				
				// Monitoring colors
				'monitoring-success': {
					DEFAULT: 'var(--monitoring-success)',
					light: 'var(--monitoring-success-light)',
					dark: 'var(--monitoring-success-dark)'
				},
				'monitoring-warning': {
					DEFAULT: 'var(--monitoring-warning)',
					light: 'var(--monitoring-warning-light)',
					dark: 'var(--monitoring-warning-dark)'
				},
				'monitoring-error': {
					DEFAULT: 'var(--monitoring-error)',
					light: 'var(--monitoring-error-light)',
					dark: 'var(--monitoring-error-dark)'
				},
				'monitoring-info': {
					DEFAULT: 'var(--monitoring-info)',
					light: 'var(--monitoring-info-light)',
					dark: 'var(--monitoring-info-dark)'
				},
				'monitoring-text': {
					primary: 'var(--monitoring-text-primary)',
					secondary: 'var(--monitoring-text-secondary)',
					tertiary: 'var(--monitoring-text-tertiary)',
					muted: 'var(--monitoring-text-muted)'
				},
				'monitoring-bg': {
					primary: 'var(--monitoring-bg-primary)',
					secondary: 'var(--monitoring-bg-secondary)',
					tertiary: 'var(--monitoring-bg-tertiary)',
					accent: 'var(--monitoring-bg-accent)'
				},
				'monitoring-border': {
					light: 'var(--monitoring-border-light)',
					medium: 'var(--monitoring-border-medium)',
					dark: 'var(--monitoring-border-dark)'
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: {
						height: '0'
					},
					to: {
						height: 'var(--radix-accordion-content-height)'
					}
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)'
					},
					to: {
						height: '0'
					}
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out'
			}
		}
	},
	plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
} satisfies Config;
