# Usage: mk <skill-name> "<description>" <<'X' ...body... X
# Writes .claude/skills/<skill-name>/SKILL.md with frontmatter. Knowledge skills are not user-invocable.
mk(){ local d=".claude/skills/$1"; mkdir -p "$d"; { printf -- '---\nname: %s\ndescription: "%s"\nuser-invocable: false\n---\n\n' "$1" "$2"; cat; } > "$d/SKILL.md"; }
