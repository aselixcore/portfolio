use std::cell::RefCell;
use std::fmt::Write;

// The browser copies UTF-8 into this buffer and reads a result before the next call.
thread_local! {
    static IO: RefCell<Vec<u8>> = RefCell::new(Vec::new());
}
#[no_mangle]
pub extern "C" fn buffer(n: usize) -> *mut u8 {
    IO.with(|b| {
        let mut v = b.borrow_mut();
        v.resize(n, 0);
        v.as_mut_ptr()
    })
}
#[no_mangle]
pub extern "C" fn execute() -> usize {
    IO.with(|b| {
        let mut v = b.borrow_mut();
        let s = String::from_utf8_lossy(&v);
        let fields: Vec<_> = s.split('\0').collect();
        let response = if fields.len() == 6 {
            command(
                fields[0], fields[1], fields[2], fields[3], fields[4], fields[5],
            )
        } else {
            String::new()
        };
        *v = response.into_bytes();
        v.len()
    })
}

// A simulated process starts from a clean Windows profile. No host processes or disk.
fn command(cmd: &str, version: &str, vendor: &str, home: &str, tool: &str, vars: &str) -> String {
    let mut path = format!(r"{}\bin;C:\Windows\System32;C:\Windows", home);
    let mut env = vec![("JAVA_HOME", home)];
    let (bin, release, folder) = match tool {
        "Maven" => ("mvn", "3.9.9", r"C:\Tools\apache-maven-3.9.9"),
        "Gradle" => ("gradle", "8.10.2", r"C:\Tools\gradle-8.10.2"),
        _ => ("", "", ""),
    };
    if !bin.is_empty() {
        path = format!(r"{}\bin;{}", folder, path);
        if bin == "mvn" {
            env.extend([("MAVEN_HOME", folder), ("M2_HOME", folder)])
        } else {
            env.push(("GRADLE_HOME", folder))
        }
    }
    env.push(("PATH", &path));
    for (k, v) in vars.lines().filter_map(|x| x.split_once('=')) {
        env.retain(|(key, _)| !key.eq_ignore_ascii_case(k));
        env.push((k, v));
    }
    let get = |key: &str| {
        env.iter()
            .find(|(k, _)| k.eq_ignore_ascii_case(key))
            .map(|(_, v)| *v)
            .unwrap_or("")
    };
    let cmd = cmd.trim();
    let low = cmd.to_ascii_lowercase();
    let low = low.as_str();
    match low {
        "java -version"|"java --version"=>format!("openjdk version \"{}\"\n{} OpenJDK Runtime Environment\nOpenJDK 64-Bit Server VM",version,vendor),
        "javac -version"|"javac --version"=>format!("javac {}",version),
        "where java"|"where.exe java"|"which java"=>format!(r"{}\bin\java.exe",home),
        "mvn -v"|"mvn --version"|"mvn -version" if bin=="mvn"=>format!("Apache Maven {}\nMaven home: {}\nJava version: {}, vendor: {}",release,folder,version,vendor),
        "gradle -v"|"gradle --version" if bin=="gradle"=>format!("Gradle {}\nJVM: {} ({})",release,version,vendor),
        "env"|"set"|"printenv"|"get-childitem env:"=>env.into_iter().map(|(k,v)|format!("{}={}",k,v)).collect::<Vec<_>>().join("\n"),
        "help"|"?"=>"java -version   javac -version   where java\nenv   echo $JAVA_HOME   echo $env:PATH   echo %JAVA_HOME%\nmvn -v   gradle -v   clear   exit".into(),
        "pwd"|"cd"=>r"C:\Projects\Demo".into(),
        "ls"|"dir"=>"src    pom.xml    README.md".into(),
        "path"=>get("PATH").into(),
        _ if low.starts_with("echo ")||low.starts_with("printenv ")||low.starts_with("$env:")||low.starts_with("set ")=>{
            let arg=cmd.split_once(' ').map_or(cmd,|(_,v)|v.trim());
            let key=arg.trim_matches('%').trim_start_matches('$');
            let key=if key.get(..4).is_some_and(|s|s.eq_ignore_ascii_case("env:")){&key[4..]}else{key};
            let value=get(key);
            if value.is_empty() && low.starts_with("echo ") && key==arg {arg.into()} else {value.into()}
        },
        _ if low.starts_with("mvn ") || low.starts_with("gradle ")=>"Choose the matching build tool in the launcher and try its version command.".into(),
        _=>"Demo: command unavailable. Type help for supported commands.".into()
    }
}

// Build the copper traces of each interactive layer in the portfolio illustration.
#[no_mangle]
pub extern "C" fn traces(layer: usize) -> usize {
    let mut svg = String::new();
    for side in 0..4 {
        let _ = write!(svg, r#"<g transform="rotate({} 160 160)">"#, side * 90);
        for i in 0..26 {
            let x = 32 + i * 10;
            let d = (i * 17 + layer * 13 + side * 7) % 32;
            let bend = if x < 160 { 1 } else { -1 };
            let dx = bend * ((x as i32 - 160).abs() / 2);
            let end = if layer == 0 { 90 + (i % 4) * 3 } else { 81 };
            let start = 13 + (i % 3) * 4;
            let mid = start + d / 2;
            let far = (mid + dx.unsigned_abs() as usize).min(end);
            let xx = x as i32 + dx;
            let _ = write!(
                svg,
                r#"<path d="M{x} {start}V{mid}L{xx} {far}V{end}"/><circle cx="{x}" cy="{start}" r="1.65"/>"#
            );
        }
        svg.push_str("</g>");
    }
    IO.with(|b| {
        *b.borrow_mut() = svg.into_bytes();
        b.borrow().len()
    })
}
