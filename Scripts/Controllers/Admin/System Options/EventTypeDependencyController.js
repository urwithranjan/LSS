
lssMvcApp.controllerProvider.register("EventTypeDependencyCtrl", ['$scope', 'commonLssService', '$http', '$state', '$timeout', function ($scope, commonLssService, $http, $state, $timeout) {
    updateTokens();

    commonLssService.setTitle("Event Type Dependancy");
    $scope.Labels = commonLssService.getCurrentLabels();
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var buttonRecord = 0;
    $scope.Delete = false;
    $scope.Header = true;
    $scope.decrease = true;
    var divId = -1;
    var message = "";

    $("#ddlDivision").kendoDropDownList({
        autoBind: true,
        dataTextField: "Division",
        dataValueField: "DivisionID",
        change: function () {
            loadDivisionOffice()

        },
        dataSource: {
            type: "json",
            transport: {
                read: {
                    url: getLetterFormatDivisionDataAPI,
                    data: {
                        Envid: Env,
                        Empid: EmployeeId
                    }

                }
            },
            requestEnd: function (e) {
                e.response.unshift({ Division: "", DivisionID: "0" });
            }
        }
    });

    function loadDivisionOffice() {
        var parentdivId = $("#ddlDivision").val();
        var child = $('#ddlDivisionOffice').data().kendoDropDownList;
        child.enable(true);
        $("#ddlDivisionOffice").val("").data("kendoDropDownList").text("");

        var opportunity = $("#ddlDivisionOffice").data("kendoDropDownList");
        opportunity.dataSource.read({
            Envid: Env,
            DivisionId: parentdivId,
            Empid: EmployeeId
        });
    }

    $("#ddlDivisionOffice").kendoDropDownList(
        {
            dataTextField: "Office",
            dataValueField: "OfficeID",
            autoBind: true,
            dataSource: {
                type: "json",
                transport: {
                    read: {
                        url: getDivisionOfficeAPI,
                        data: {
                            Envid: Env,
                            DivisionId: divId,
                            Empid: EmployeeId
                        }

                    }
                },

                requestEnd: function (e) {
                    e.response.unshift({ Office: "", OfficeID: '0' });
                }
            },

        });

    $("#ddlEventType").kendoDropDownList({
        dataTextField: "EVENT_TYPE_DESC",
        dataValueField: "EVENT_TYPE_ID",
        autoBind: true,
        dataSource: {
            type: "json",
            transport: {
                read: {
                    url: getEventType,
                    data: {
                        envId: Env,

                    }

                }
            }
        },

    });

    $("#ddlNextEventType").kendoDropDownList({
        dataTextField: "EVENT_TYPE_DESC",
        dataValueField: "EVENT_TYPE_ID",
        autoBind: true,
        dataSource: {
            type: "json",
            transport: {
                read: {
                    url: getEventType,
                    data: {
                        envId: Env,

                    }

                }
            }

        },

    });

    var data = [
              { text: "Yes", value: "Y" },
              { text: "No", value: "N" },
    ];
    $("#ddlAllReqInd").kendoDropDownList({
        dataTextField: "text",
        dataValueField: "value",
        dataSource: data,
    }
    );


    $scope.DeleteEvent = function () {
        bootbox.dialog({
            message: $scope.Labels.EventTypeDependencyConfirmation + $scope.source[buttonRecord].EVENT_TYPE_DESC + "?",
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $http({
                            method: 'GET',
                            cache: false,
                            url: DeleteEventTypeDependency,
                            params: {
                                envId: Env,
                                orgDivId: $scope.source[buttonRecord].DIVISION_ID,
                                orgDivOffId: $scope.source[buttonRecord].DIVISION_OFFICE_ID,
                                eventTypeId: $("#ddlEventType").data("kendoDropDownList").value(),
                                orgNextEventTypeId: $scope.source[buttonRecord].NEXT_EVENT_TYPE_ID
                            }

                        }).success(function (data) {
                            showLssNotification('', 'Data deleted successfully', 'success');
                            commonLssService.LetterPanelId = 'EventTypeMaintenance';
                            commonLssService.SysName = "Event Type Maintenance";
                            commonLssService.setLetterFormatState({});
                        }).error(function (data) {});
                    }
                },
                No: {
                    label: "No",
                    callback: function () {

                    }
                }
            }
        });
    }


    $scope.Save = function () {
        if (commonLssService.getLetterFormatState().obj !== undefined && commonLssService.getLetterFormatState().obj.EventTypeId !== null) {
            $scope.updateEventData();
        }
        else {
            if (validateEventDependency()) {
                $http({
                    method: 'GET',
                    cache: false,
                    url: insertEventTypeDependency,
                    params: {
                        envId: Env,
                        iDivision: $("#ddlDivision").data("kendoDropDownList").value(),
                        iDivOffice: $("#ddlDivisionOffice").data("kendoDropDownList").value(),
                        eventTypeId: $("#ddlEventType").data("kendoDropDownList").value(),
                        nextEventTypeId: $("#ddlNextEventType").data("kendoDropDownList").value(),
                        iDueDays: $scope.DueDays == undefined ? 0 : $scope.DueDays,
                        sAllReqInd: $("#ddlAllReqInd").data("kendoDropDownList").value(),
                        sToDoDesc: $scope.todoListDesc == undefined ? "#EmptyString": $scope.todoListDesc,
                        iEmployeeID: EmployeeId
                    }

                }).success(function (data) {
                    //$state.go("EventTypeMaintenance", {}, {
                    //    reload: true
                    //});
                    showLssNotification('', 'Data saved successfully', 'success');
                    commonLssService.LetterPanelId = 'EventTypeMaintenance';
                    commonLssService.setLetterFormatState({  });

                }).error(function (data) {

                });
            }
            else {
                bootbox.alert({
                    message: message,
                    title: "Alert"
                })
            }

        }
    }


    $scope.updateEventData = function () {
        if (validateEventDependency()) {
            $http({
                method: 'GET',
                cache: false,
                url: updateEventTypeDependency,
                params: {
                    envId: Env,
                    orgDivId: $scope.source[buttonRecord].DIVISION_ID,
                    orgDivOffId: $scope.source[buttonRecord].DIVISION_OFFICE_ID,
                    orgNextEventTypeId: $scope.source[buttonRecord].NEXT_EVENT_TYPE_ID,
                    iDivision: $("#ddlDivision").data("kendoDropDownList").value(),
                    iDivOffice: $("#ddlDivisionOffice").data("kendoDropDownList").value(),
                    eventTypeId: $("#ddlEventType").data("kendoDropDownList").value(),
                    nextEventTypeId: $("#ddlNextEventType").data("kendoDropDownList").value(),
                    iDueDays: $scope.DueDays,
                    sAllReqInd: $("#ddlAllReqInd").data("kendoDropDownList").value(),
                    sToDoDesc: $scope.todoListDesc,
                    iEmployeeID: EmployeeId
                }

            }).success(function (data) {
                showLssNotification('', 'Data updated successfully', 'success');
                //$state.go("EventTypeMaintenance", {}, { reload: true });
                commonLssService.LetterPanelId = 'EventTypeMaintenance';
                commonLssService.setLetterFormatState({  });

            }).error(function (data) {
            });
        }
        else {
            bootbox.alert({
                message: message,
                title: "Alert"
            })
        }
    }


    function validateEventDependency() {
        var numbers = /^[0-9]+$/;
        var value = true
        var isnum = /^\d+$/.test($scope.DueDays);
        message = $scope.Labels.EventTypeDependencyHeaderForm + '<br />' + '<br />';
        if ($("#ddlEventType").data("kendoDropDownList").value() == $("#ddlNextEventType").data("kendoDropDownList").value()) {
            message = message + "" + "\u2022" + $scope.Labels.EventTypeHeaderDuplicate +'<br />' + '<br />';
            value = false;
        }

        if ($scope.DueDays !== undefined && !(isnum)) {
            message = message + "" + "\u2022" + $scope.Labels.EventTypeDependencyNumericDueDays + '<br />' + '<br />';
            value = false;
        }
        if ($scope.DueDays == 0) {
            message = message + "" + "\u2022" + $scope.Labels.EventTypeDependencyDueDaysMorethenzero + '<br />' + '<br />';
            value = false;
        }
        return value;
    }

    //update/edit event type dependency
    if (commonLssService.getLetterFormatState().obj !== undefined && commonLssService.getLetterFormatState().obj.EventTypeId !== null) {
        $http({
            method: 'GET',
            cache: false,
            url: getEventTypeDependency,
            params: {
                envId: Env,
                eventTypeId: commonLssService.getLetterFormatState().obj.EventTypeId,

            }

        }).success(function (data) {
            $scope.source = angular.toJson(data.Table);
            $scope.source = JSON.parse($scope.source);
            $scope.loadDependencyControlValues($scope.source, buttonRecord);
            console.log($scope.source)
            $scope.Header = false;

        }).error(function (data) {

        });
    }
    else {
        var dropdownlist = $("#ddlEventType").data("kendoDropDownList");
        $("#ddlEventType").data("kendoDropDownList").value(localStorageService.get("EventTypeId"));
        dropdownlist.enable(false);
        $scope.decrease = true;
        $scope.increase = true;
        $scope.Delete = false;
    }

    $scope.loadDependencyControlValues = function (source, buttonRecord) {

        var dropdownlist = $("#ddlEventType").data("kendoDropDownList");
        dropdownlist.enable(false);
        if (source.length == 0) {
            $("#ddlEventType").data("kendoDropDownList").value(commonLssService.getLetterFormatState().obj.EventTypeId);
            $scope.decrease = true;
            $scope.increase = true;
            $scope.Delete = false;
        }
        else if (source.length == 1) {
            $scope.decrease = true;
            $scope.increase = true;
            $scope.Delete = true;
            $scope.RecordCount = "1/1 Record";
        }
        else {
            $scope.Delete = true;
            idx = buttonRecord + 1;
            $scope.RecordCount = idx + "/" + $scope.source.length + " Records";
        }
        var ddlOffice = $("#ddlDivisionOffice").data("kendoDropDownList");
        ddlOffice.dataSource.read({
            Envid: Env,
            DivisionId: source[buttonRecord].DIVISION_ID,
            Empid: EmployeeId
        });
        $("#ddlDivision").data("kendoDropDownList").value(source[buttonRecord].DIVISION_ID);
        $timeout(function () {
            $("#ddlDivisionOffice").data("kendoDropDownList").value(source[buttonRecord].DIVISION_OFFICE_ID);
            $("#ddlDivisionOffice").data("kendoDropDownList").text(source[buttonRecord].OFFICE_NAME);
        }, 1000);

        $("#ddlEventType").data("kendoDropDownList").value(source[buttonRecord].EVENT_TYPE_ID);
        $("#ddlNextEventType").data("kendoDropDownList").value(source[buttonRecord].NEXT_EVENT_TYPE_ID);
        $("#ddlAllReqInd").data("kendoDropDownList").value(source[buttonRecord].ALL_REQ_IND);
        $scope.DueDays = source[buttonRecord].DUE_DAYS;
        $scope.todoListDesc = source[buttonRecord].TO_DO_LIST_DESC;
        if (!$scope.$$phase) {
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

        }
    }

    $scope.decreaseEvent = function () {
        if (buttonRecord != 0) {
            buttonRecord = buttonRecord - 1;
            $scope.loadDependencyControlValues($scope.source, buttonRecord);
        }
        if (buttonRecord == 0) {
            $scope.decrease = true;
        }
        $scope.increase = false;

    }

    $scope.increaseEvent = function () {
        if (buttonRecord < $scope.source.length - 1) {
            buttonRecord = buttonRecord + 1;
            $scope.loadDependencyControlValues($scope.source, buttonRecord);
        }
        if (buttonRecord == $scope.source.length - 1) {
            $scope.increase = true;
        }
        $scope.decrease = false;
    }

    $scope.EventHome = function () {
        //$state.go("EventTypeMaintenance", {}, {});
        commonLssService.LetterPanelId = 'EventTypeMaintenance';
        commonLssService.SysName = "Event Type Maintenance";
        commonLssService.setLetterFormatState({  });
    }



}]);