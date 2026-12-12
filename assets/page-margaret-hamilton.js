(function () {
  const milestones = [
    {
      year: "1936",
      sub: "Paoli, Indiana",
      title: "Birth and early curiosity",
      text: "Margaret Heafield is born on August 17, 1936, in Indiana. Growing up in a family passionate about literature and philosophy, she develops strong analytical and problem-solving skills.",
      takeaway: "Her philosophical training later shaped how she reasoned about logic, edge cases, and system safety."
    },
    {
      year: "1958",
      sub: "Earlham College",
      title: "Mathematics degree & arrival at MIT",
      text: "She earns a B.A. in mathematics with a minor in philosophy from Earlham College, then joins MIT in 1959 to program weather-prediction models with meteorologist Edward Lorenz.",
      takeaway: "Working on early weather simulations introduced her to real-time debugging on computers without modern operating systems."
    },
    {
      year: "1965",
      sub: "MIT Instrumentation Lab",
      title: "Joining the Apollo flight software team",
      text: "After programming for the SAGE air defense project at Lincoln Laboratory, she joins the Apollo effort at MIT and becomes Director of the Software Engineering Division.",
      takeaway: "She led the team responsible for onboard navigation and lunar landing software for Apollo and Skylab."
    },
    {
      year: "1969",
      sub: "Apollo 11 Moon Landing",
      title: "Surviving the 1201 and 1202 overload alarms",
      text: "Minutes before Eagle touches down on the Moon, radar data overloads the Apollo Guidance Computer. Hamilton’s priority executive drops low-priority tasks and keeps landing guidance running.",
      takeaway: "Asynchrony and priority scheduling turned a potential mission abort into a historic lunar landing."
    },
    {
      year: "1986",
      sub: "Cambridge, Massachusetts",
      title: "Founding Hamilton Technologies",
      text: "Building on lessons from Apollo and Higher Order Software (1976), she founds Hamilton Technologies and develops the Universal Systems Language (USL) based on 'Development Before the Fact.'",
      takeaway: "Her goal was to eliminate interface and design errors before software is ever compiled or executed."
    },
    {
      year: "2016",
      sub: "The White House",
      title: "Presidential Medal of Freedom",
      text: "Following NASA’s Exceptional Space Act Award (2003), she receives the Presidential Medal of Freedom for pioneering modern software engineering and enabling the Apollo Moon landings.",
      takeaway: "Her iconic photo beside the Apollo code listings became a global symbol of women in computing."
    }
  ];

  const datesEl = document.getElementById("mh-dates");
  const evEl = document.getElementById("mh-ev");
  if (!datesEl || !evEl) return;

  function renderEvent(index) {
    const item = milestones[index];
    datesEl.querySelectorAll("button").forEach((btn, i) => {
      btn.setAttribute("aria-pressed", String(i === index));
    });
    evEl.innerHTML = `
      <div>
        <div class="y">${item.year}</div>
        <small>${item.sub}</small>
      </div>
      <div>
        <h3>${item.title}</h3>
        <p>${item.text}</p>
        <div class="r">${item.takeaway}</div>
      </div>
    `;
  }

  milestones.forEach((item, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = item.year;
    btn.setAttribute("aria-pressed", index === 0 ? "true" : "false");
    btn.addEventListener("click", () => renderEvent(index));
    datesEl.appendChild(btn);
  });

  renderEvent(0);
})();