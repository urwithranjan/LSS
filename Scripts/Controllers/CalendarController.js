var profileData = localStorageService.get("userProfileData");

lssMvcApp.controllerProvider.register("CalCtrl", ['$scope', '$compile', 'commonLssService', function ($scope, $compile, commonLssService) {
    updateTokens();

    $scope.$on("fieldSettingsLoaded", function (e, labels) {
        commonLssService.setTitle("Calendar");
        commonLssService.updateFieldSettingsWithMatterInfo("", "");
        var preventAction = false;
        $scope.$on("$locationChangeStart", function (event) {
            if (typeof ($scope.frmCalender) != 'undefined')
                confirmLeavePage(event, $scope.frmCalender.$dirty, commonLssService.getTarget())
            localStorageService.add("cDirty", 'false');
        });
        var dt = new Date();


        var selectedDate = localStorageService.get("CalendarDate");
        if (selectedDate) {
            $scope.selDate = new Date(selectedDate);
            localStorageService.remove("CalendarDate");
        }
        else
            $scope.selDate = new Date();

        var url = window.location.hash;
        var Ids = url.substring(url.lastIndexOf('/') + 1);
        var _MattId = Ids.split(",")[0];
        $scope.Author = null;
        if (_MattId != "") {
            $scope.MatterId = localStorageService.get("_matterId");
            $scope.MatterName = localStorageService.get("MatterName");
            $.ajax({
                url: getCalEventsByMatterIdAPI,
                data: {
                    envId: profileData.EnvId,
                    MatterId: $scope.MatterId
                },
                dataType: "json",
                success: function (result) {
                    if (result.length > 0) {
                        $scope.MatterName = result[0].MatterName;
                        $scope.Author = result[0].Author;
                    }
                },
                error: function (result) {
                }
            });
        }
        else {
            $scope.MatterId = 0;
            $scope.MatterName = null;
        }

        $("#calendar").kendoCalendar();
        $scope.Labels = commonLssService.getCurrentLabels();
        var DateVal = new Date();
        var monthNames = $scope.Labels.Month.split(":");
        var day = $scope.Labels.lblDays.split(":");
        var dayName = day[DateVal.getDay()];
        var monthName = monthNames[DateVal.getMonth()];
        $scope.DateFinalVal = dayName + ", " + monthName + " " + DateVal.getDate() + ", " + DateVal.getFullYear();
        LoadMattersGrid();

        function LoadMattersGrid() {
            $.ajax({
                url: getCalendarEventsAPI,
                cache: false,
                data: {
                    iEnvId: profileData.EnvId,
                    iMatterId: $scope.MatterId,
                    iEmpId: profileData.EmployeeId,
                    sCompanyTypeCd: profileData.CompanyTypeCode
                },
                dataType: "json",
                success: function (result) {
                    $scope.$apply(function () {
                        var dates = [];
                        for (var i = 0; i < result.length; i++) {
                            var d = new Date(result[i]["due_dt"]);
                            var toDate = new Date();
                            if (toDate.getFullYear() == d.getFullYear() &&
                                toDate.getMonth() == d.getMonth() &&
                                toDate.getDate() == d.getDate()) { }
                            else dates.push(result[i]["due_dt"]);
                        }

                        $("#calendar").empty();
                        $("#calendar").kendoCalendar({
                            change: onChange,
                            value: new Date($scope.selDate.getFullYear(), $scope.selDate.getMonth(), $scope.selDate.getDate()),
                            dates: dates,
                            month: {
                                // template for dates in month view
                                content: '# if (isInArray(data.date, data.dates)) { #' +
                                                '<i class="mdi mdi-calendar-text mdi-8px"></i>#= data.value #' +
                                             '# } else if (isInArray(data.date, [new Date])) { #' +
                                                '<i class="mdi mdi-calendar-text mdi-8px"></i>#= data.value #' +
                                             '# } else { #' +
                                             '#= data.value #' +
                                             '# } #'
                            },
                            footer: "Today - #=kendo.toString(data, 'd') #"
                        });
                    });
                },
                error: function (result) {
                }
            });
        };

        //$("#gridCalEvents").kendoTooltip({
        //    filter: (".k-grid-update"),
        //    content: "Update"
        //});
        //$("#gridCalEvents").kendoTooltip({
        //    filter: (".k-grid-cancel"),
        //    content: "Cancel"
        //});




        $scope.calGridDataSource = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getCalEventsByMatterByDateAPI,
                        cache: false,
                        dataType: "json",
                        data: {
                            iEnvId: profileData.EnvId,
                            iMatterId: $scope.MatterId,
                            iEmpId: profileData.EmployeeId,
                            sCompanyTypeCd: profileData.CompanyTypeCode,
                            calDate: kendo.toString($scope.selDate, "MM/dd/yyyy")
                        },
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {
                        }
                    });
                    LoadMattersGrid();
                },
                update: function (options) {
                    preventAction = false;
                    $.ajax({
                        url: UpdateMatterEventAPI,
                        cache: false,
                        dataType: "json",
                        data: {
                            iEnvId: profileData.EnvId,
                            eventId: options.data.EventId,
                            matterId: options.data.MatterId,
                            respParty: profileData.EmployeeId,
                            dueDate: options.data.due_dt,
                            eventDesc: options.data.EventDesc,
                            lastupdatedby: profileData.EmployeeId
                        },
                        complete: function (e) {
                            $scope.calGridDataSource.read();
                        },
                        success: function (result) {                             
                            options.success(result);
                            showLssNotification('', 'Data saved successfully', 'success');
                            localStorageService.add("cDirty", 'false');                             
                            if (syncOutlookEvent.IsOutlookEventSync) {
                                var token = "";
                                getAzureToken().then((tk) => {
                                    token = tk;
                                    if (token === "false") {
                                        showLssNotification('', 'Unable to sync event with your Outlook', 'warning');
                                    }
                                    else if (token !== "") {
                                        $.ajax({
                                            url: OutlookEventSync,
                                            data: {
                                                iEnvId: profileData.EnvId,
                                                iEventId: options.data.EventId,
                                                authtoken: token,
                                                action: 'update'
                                            },
                                            dataType: "json",
                                            type: "POST",
                                            async: true,
                                            success: function (result) {

                                            },
                                            error: function (result) {
                                                console.log(result);
                                            }
                                        });
                                    }
                                    else {
                                        const myMSALObj = new msal.PublicClientApplication(msalConfig);
                                        myMSALObj.loginPopup(loginRequest)
                                            .then(responseHandle => {
                                                var jsonData = {
                                                    'accessToken': responseHandle.accessToken, 'extExpiresOn': responseHandle.extExpiresOn
                                                }
                                                localStorageService.add("AzureToken", jsonData);
                                                token = responseHandle.accessToken;

                                                $.ajax({
                                                    url: OutlookEventSync,
                                                    data: {
                                                        iEnvId: localStorageService.get("userProfileData").EnvId,
                                                        iEventId: dataItem.EventId,
                                                        authtoken: token,
                                                        action: 'update'
                                                    },
                                                    dataType: "json",
                                                    type: "POST",
                                                    async: true,
                                                    success: function (result) {

                                                    },
                                                    error: function (result) {
                                                        console.log(result);
                                                    }
                                                });
                                            })
                                            .catch(error => {
                                                console.error(error);
                                                return "false";
                                            });
                                    }
                                });
                            }
                        },
                    });
                    LoadMattersGrid();
                },
                create: function (options) {
                    preventAction = false;
                    $.ajax({
                        url: InsertMatterEventAPI,
                        cache: false,
                        dataType: "json",
                        data: {
                            envId: profileData.EnvId,
                            matterId: $scope.MatterId,
                            respParty: profileData.EmployeeId,
                            dueDate: kendo.toString($scope.selDate, "MM/dd/yyyy"),
                            eventDesc: options.data.EventDesc
                        },
                        success: function (result) {                             
                            if (syncOutlookEvent.IsOutlookEventSync) {
                                if (result > 0) {
                                    var _url = returnAppUrl(true) + "/Views/Matter/MatterInformation/OutlookPopup.html?POPUP=true";
                                    var token = "";
                                    getAzureToken().then((tk) => {
                                        token = tk;
                                        if (token === "false") {
                                            showLssNotification('', 'Unable to sync event with your Outlook', 'warning');
                                        }
                                        else if (token !== "") {
                                            var params = { "authtoken": token, "eventId": result };
                                            commonLssService.setPopupParameters(params);
                                            commonLssService.showInModalWindow($("#dialogOutlook"), $scope.dialogOutlook, "Outlook Calender Popup", _url, "35%", "25%", null, null);
                                            showLssNotification('', 'Data saved successfully', 'success');
                                        }
                                        else {
                                            const myMSALObj = new msal.PublicClientApplication(msalConfig);
                                            myMSALObj.loginPopup(loginRequest)
                                                .then(responseHandle => {
                                                    var jsonData = {
                                                        'accessToken': responseHandle.accessToken, 'extExpiresOn': responseHandle.extExpiresOn
                                                    }
                                                    localStorageService.add("AzureToken", jsonData);
                                                    token = responseHandle.accessToken;
                                                    var params = { "authtoken": token, "eventId": result };
                                                    commonLssService.setPopupParameters(params);
                                                    commonLssService.showInModalWindow($("#dialogOutlook"), $scope.dialogOutlook, "Outlook Calender Popup", _url, "35%", "25%", null, null);
                                                })
                                                .catch(error => {
                                                    console.error(error);
                                                    return "false";
                                                });
                                        }
                                        options.success(result);
                                    });                                   
                                }
                            }
                        },
                        error: function (result) {
                        },
                        complete: function (e) {
                            $scope.calGridDataSource.read();
                        }
                    });
                    $scope.calGridDataSource.read();
                    LoadMattersGrid();
                }
            },
            pageSize: 10,
            schema: {
                model: {
                    id: "EventId",
                    fields: {
                        MatterId: { editable: false, nullable: true, type: "number" },
                        MatterName: { editable: false, nullable: true },
                        Author: { editable: false, nullable: true },
                        EventDesc: { validation: { required: { message: "Description is required." } } },
                    }
                }
            },
            requestStart: function (e) { //prevent grid navigation
                if (preventAction) {
                    e.preventDefault();
                }
            }
        })
        $scope.gridCalEventsOptions = jQuery.extend({}, commonLssService.lssGridConfig('Calendar Events Grid Export', 'gridCalEvents'));
        $scope.gridCalEventsOptions.dataSource = $scope.calGridDataSource;
        //$scope.gridCalEventsOptions.height = 400;
        $scope.gridCalEventsOptions.autoBind = true;
        if (_MattId != "") {
            $scope.gridCalEventsOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
        }
        if (_MattId != "") {
            $scope.gridCalEventsOptions.columns = [
                {
                    field: "MatterId", title: $scope.Labels.MatterId, filterable: { ui: function (element) { element.kendoNumericTextBox({ format: "#" }); } }, template: $scope.MatterId,
                    minResizableWidth: 100, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"}
                },
                {
                    field: "MatterName", title: $scope.Labels.MatterName, template: $scope.MatterName,
                    minResizableWidth: 200
                },
                {
                    field: "Author", title: $scope.Labels.Author, template: $scope.Author,
                    minResizableWidth: 150
                },
                {
                    field: "EventDesc", title: $scope.Labels.Description,
                    minResizableWidth: 300
                },
                {
                    command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "destroy", text: " ", imageClass: "k-icon k-delete" }], width: "100px"
                   
                }          
            ];
        }
        else {
            $scope.gridCalEventsOptions.columns = [
                {
                    field: "MatterId", title: $scope.Labels.MatterId, filterable: { ui: function (element) { element.kendoNumericTextBox({ format: "#" }); } }, template: $scope.MatterId,
                    minResizableWidth: 100,
                    attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
                },
                {
                    field: "MatterName", title: $scope.Labels.MatterName, template: $scope.MatterName,
                    minResizableWidth: 200
                },
                {
                    field: "Author", title: $scope.Labels.Author, template: $scope.Author,
                    minResizableWidth: 150
                },
                {
                    field: "EventDesc", title: $scope.Labels.Description,
                    minResizableWidth: 300,
                    attributes: { style: "word-wrap: break-word" }
                }
            ];

            $scope.gridCalEventsOptions.selectable = true;
        }

        $scope.gridCalEventsOptions.editable = {
            mode: "inline",
            confirmation: false
        };

        $scope.gridCalEventsOptions.edit = function (e) {
            preventAction = true;
            $(".k-grid-cancel").unbind('click');
            $(".k-grid-cancel").bind('click', function (event) {
                localStorageService.add("cDirty", 'false');
                if (localStorageService.get("cDirty") == 'true') {
                    event.preventDefault();
                    event.stopPropagation();
                    bootbox.dialog({
                        message: "Are you sure you want to leave?",
                        title: "Legal Solutions Suite",
                        buttons: {
                            Yes: {
                                label: CommonLabels.Yes,
                                callback: function () {
                                    localStorageService.add("cDirty", 'false');
                                    $(".k-grid-cancel").click();
                                }
                            },
                            No: {
                                label: CommonLabels.No,
                                callback: function () {
                                    localStorageService.add("cDirty", 'true');
                                }
                            }
                        }
                    });
                }

            });
        };
        $scope.gridCalEventsOptions.cancel = function (e) {
            preventAction = false;
        }
        $scope.gridCalEventsOptions.dataBound = function (e) {
            preventAction = false;
            commonLssService.CheckGrid('Calendar Events Grid Export', 'gridCalEvents');
            $(".k-grid-delete").unbind('click');
            $(".k-grid-delete").bind('click', function (event) {
                event.preventDefault();
                event.stopPropagation();
                var selectedrow = $(event.currentTarget).closest("td").closest("tr");
                var dataItem = $('#gridCalEvents').data('kendoGrid').dataItem(selectedrow);
                bootbox.dialog({
                    message: $scope.Labels.DeleteMsg,
                    title: $scope.Labels.Title,
                    buttons: {
                        Yes: {
                            label: "Yes",
                            callback: function () {
                                $.ajax({
                                    url: MatterEventSetDeleteAPI,
                                    cache: false,
                                    dataType: "json",
                                    data: {
                                        iEnvId: profileData.EnvId,
                                        eventId: dataItem.EventId
                                    }, 
                                    success: function (result) {
                                        if (syncOutlookEvent.IsOutlookEventSync) {
                                            var token = "";
                                            getAzureToken().then((tk) => {
                                                token = tk;
                                                if (token === "false") {
                                                    showLssNotification('', 'Unable to sync event with your Outlook', 'warning');
                                                }
                                                else if (token !== "") {
                                                    $.ajax({
                                                        url: OutlookEventDelete,
                                                        data: {
                                                            iEnvId: localStorageService.get("userProfileData").EnvId,
                                                            iEventId: dataItem.EventId,
                                                            authtoken: token,
                                                        },
                                                        dataType: "json",
                                                        type: "POST",
                                                        async: true,
                                                        success: function (result) {

                                                        },
                                                        error: function (result) {
                                                            console.log(result);
                                                        }
                                                    });
                                                }
                                                else {
                                                    const myMSALObj = new msal.PublicClientApplication(msalConfig);
                                                    myMSALObj.loginPopup(loginRequest)
                                                        .then(responseHandle => {
                                                            var jsonData = {
                                                                'accessToken': responseHandle.accessToken, 'extExpiresOn': responseHandle.extExpiresOn
                                                            }
                                                            localStorageService.add("AzureToken", jsonData);
                                                            token = responseHandle.accessToken;

                                                            $.ajax({
                                                                url: OutlookEventDelete,
                                                                data: {
                                                                    iEnvId: localStorageService.get("userProfileData").EnvId,
                                                                    iEventId: dataItem.EventId,
                                                                    authtoken: token,
                                                                },
                                                                dataType: "json",
                                                                type: "POST",
                                                                async: true,
                                                                success: function (result) {

                                                                },
                                                                error: function (result) {
                                                                    console.log(result);
                                                                }
                                                            });
                                                        })
                                                        .catch(error => {
                                                            console.error(error);
                                                            return "false";
                                                        });
                                                }
                                            });
                                        }
                                    },
                                    complete: function (e) {
                                        $scope.calGridDataSource.read();
                                    }

                                });
                                LoadMattersGrid();
                            }
                        },
                        NO: {
                            label: "No"
                        }
                    }
                });

            });



        }

        function onChange() {
            var value = this.value();
            $scope.selDate = new Date(value.getFullYear(), value.getMonth(), value.getDate());
            $scope.calGridDataSource.read();
        }

        $(function () { $('#btnClose').click(function () { $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft"); }); })


    });

}]);


function isInArray(date, dates) {
    for (var idx = 0, length = dates.length; idx < length; idx++) {
        var d = new Date(dates[idx]);
        if (date.getFullYear() == d.getFullYear() &&
            date.getMonth() == d.getMonth() &&
            date.getDate() == d.getDate()) {
            return true;
        }
    }
    return false;
}