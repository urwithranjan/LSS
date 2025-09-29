
lssMvcApp.controllerProvider.register("EventTypeCtrl", ['$scope', 'commonLssService', '$http', '$state', function ($scope, commonLssService, $http, $state) {
    updateTokens();

    commonLssService.setTitle("Event Type");

    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var gridData;
    var length;
    var message = ""; //validation message
    var EventObj;  //Object passed from Event home Screen to Add Event screen
    var EventEditObj; //Object passed from Event home Screen to Edit Event screen
    $scope.Editbutton = true; //Enable the update button on grid row selection
    $scope.Header = true; //Header based on Add/Edit screen

    //Enable text box and clear button based on  Add/Edit screen
    $scope.Data = {
        txtEventId: false,
        Delete: false
    };

    //$scope.Labels = GetScreenLocalizationLabels("EventTypeMaintenance");
    $scope.Labels = commonLssService.getCurrentLabels();

    //Event Home Screen Starts from Here
    $scope.EventTypeHomeGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Event Type Grid Export', 'EventTypeHomeGrid'));

    $scope.LoadEventTypeGrid = new kendo.data.DataSource({
        type: "json",

        transport: {

            read: function (options) {
                $.ajax({
                    url: getEventTypeGridData,
                    dataType: "json",
                    data: {
                        envId: Env,
                        empId: EmployeeId
                    },

                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {

                    }
                });
            },

        },

        pageSize: $scope.EventTypeHomeGridOptions.pageable.pageSize,

    });

    $scope.EventTypeHomeGridOptions.dataSource = $scope.LoadEventTypeGrid;
    $scope.EventTypeHomeGridOptions.dataBound = datalength;
    $scope.EventTypeHomeGridOptions.autobind = true;
    $scope.EventTypeHomeGridOptions.selectable = true;
    $scope.EventTypeHomeGridOptions.change = onChange;
    $scope.EventTypeHomeGridOptions.columns = [

              {
                  field: "EVENT_TYPE_ID", attributes: { "class": "textalignright" },title: $scope.Labels.EventTypeHeaderId, headerAttributes: { style: "white-space: normal" }
              },
              {
                  field: "EVENT_TYPE_DESC", title: $scope.Labels.EventTypeHeaderDesc, headerAttributes: { style: "white-space: normal" }
              },
              {
                  field: "TO_DO_LIST_IND", title: $scope.Labels.EventTypeHeaderInd, headerAttributes: { style: "white-space: normal" }
              },
              {
                  field: "TO_DO_LIST_DESC", title: $scope.Labels.EventTypeHeaderToDoDesc, headerAttributes: { style: "white-space: normal" }
              },
              {
                  field: "TO_DO_LIST_RESPONSIBLE_PARTY_CD", title: $scope.Labels.EventTypeHeaderToDoPartyCd, headerAttributes: { style: "white-space: normal" }
              },
              {
                  field: "CALENDAR_DISPLAY_IND", title: $scope.Labels.EventTypeHeaderCalendarInd, headerAttributes: { style: "white-space: normal" }
              },
              {
                  field: "HISTORY_IND", title: $scope.Labels.EventTypeHeaderHistoryInd, headerAttributes: { style: "white-space: normal" }
              },
              {
                  field: "MATTER_CLAIMANT_LEVEL_CD", title: $scope.Labels.EventTypeHeaderMatterClaimantCd, headerAttributes: { style: "white-space: normal" }
              },
              {
                  field: "CLAIMANT_REQ_IND", title: $scope.Labels.EventTypeHeaderClaimantReqInd, headerAttributes: { style: "white-space: normal" }
              },
              {
                  field: "MATTER_REQ_IND", title: $scope.Labels.EventTypeHeaderMatterReqInd, headerAttributes: { style: "white-space: normal" }
              },
              {
                  field: "FIRM_REQ_IND", title: $scope.Labels.EventTypeHeaderFirmReqInd, headerAttributes: { style: "white-space: normal" }
              },


    ];


    //Grid Data bound function
    function datalength(kendoEvent) {
        EventObj = {
            length: kendoEvent.sender.dataSource._data.length,
            gridData: kendoEvent.sender.dataSource._data
        }

        commonLssService.CheckGrid('LSS Event Type Grid Export', 'EventTypeHomeGrid');
    }



    //Add Event screen is navigated
    $scope.AddEvent = function () {
        //$state.go('AddEvent', { obj: EventObj })
        commonLssService.LetterPanelId = 'AddEvent';
        commonLssService.SysName = "Add New Event Type";
        commonLssService.setLetterFormatState({ obj: EventObj });
        $scope.Data.Delete = false;
        if (!$scope.$$phase) {
            $scope.$apply();
        }
    }


    function onChange(arg) {
        $scope.Editbutton = false;
        $scope.$apply();
        EventEditObj = {
            EventTypeId: this.dataItem(this.select()).EVENT_TYPE_ID,
            EventTypeDesc: this.dataItem(this.select()).EVENT_TYPE_DESC,
            TodoListInd: this.dataItem(this.select()).TO_DO_LIST_IND,
            TodoListDesc: this.dataItem(this.select()).TO_DO_LIST_DESC,
            TodoListResponsiblePartyCd: this.dataItem(this.select()).TO_DO_LIST_RESPONSIBLE_PARTY_CD,
            CalendarDisplay: this.dataItem(this.select()).CALENDAR_DISPLAY_IND,
            HistoryInd: this.dataItem(this.select()).HISTORY_IND,
            MatterClaimantLevelCd: this.dataItem(this.select()).MATTER_CLAIMANT_LEVEL_CD,
            ClaimantReqInd: this.dataItem(this.select()).CLAIMANT_REQ_IND,
            MatterReqInd: this.dataItem(this.select()).MATTER_REQ_IND,
            FirmReqInd: this.dataItem(this.select()).FIRM_REQ_IND

        }

    }


    //Edit Page navigation
    $scope.EditEvent = function () {
        //$state.go('AddEvent', { obj: EventEditObj })
        commonLssService.LetterPanelId = 'AddEvent';
        commonLssService.SysName = "Update Event Type"
        commonLssService.setLetterFormatState({ obj: EventEditObj });
    }

    $scope.AddEventDependency = function () {
        localStorageService.add("EventTypeId", EventEditObj.EventTypeId);
        EventEditObj.EventTypeId = null;
        //$state.go('EventDependency', { obj: EventEditObj })
        commonLssService.LetterPanelId = 'EventDependency';
        commonLssService.SysName = "Add New Event Type Dependency"
        commonLssService.setLetterFormatState({ obj: EventEditObj });
    }

    $scope.EditEventDependency = function () {
        //$state.go('EventDependency', {
        //    obj: EventEditObj
        //})
        commonLssService.LetterPanelId = 'EventDependency';
        commonLssService.SysName = "Update Event Type Dependency"
        commonLssService.setLetterFormatState({ obj: EventEditObj });
    }

    if (commonLssService.getLetterFormatState().obj != undefined) {

        // Add Event Screen starts from here
        var data = [
               { text: "Yes", value: "Y" },
               {
                   text: "No", value: "N"
               },
        ];

        $("#ddlToDo").kendoDropDownList({
            dataTextField: "text",
            dataValueField: "value",
            dataSource: data,

        });

        $("#ddlcalendar").kendoDropDownList({
            dataTextField: "text",
            dataValueField: "value",
            dataSource: data,

        });



        $("#ddlHistory").kendoDropDownList({
            dataTextField: "text",
            dataValueField: "value",
            dataSource: data,

        });



        var PartyCode = [
            { text: " ", value: " " },
           { text: "Division", value: "D" },
           {
               text: "Law Firm", value: "L"
           },
           {
               text: "Both", value: "B"
           }, //need to check
        ];

        $("#ddlPartyCode").kendoDropDownList({
            dataTextField: "text",
            dataValueField: "value",
            dataSource: PartyCode,

        });



        var LevelCode = [
          { text: "C", value: "C" },
          {
              text: "M", value: "M"
          },
        ];

        $("#ddlMatterClaimantCd").kendoDropDownList({
            dataTextField: "text",
            dataValueField: "value",
            dataSource: LevelCode,

        });



        var ReqInd = [
             {
                 text: "0", value: "0"
             },
         { text: "1", value: "1" }

        ];

        $("#ddlClaimantInd").kendoDropDownList({
            dataTextField: "text",
            dataValueField: "value",
            dataSource: ReqInd,

        });


        $("#ddlMatterInd").kendoDropDownList({
            dataTextField: "text",
            dataValueField: "value",
            dataSource: ReqInd,

        });


        $("#ddlFirmInd").kendoDropDownList({
            dataTextField: "text",
            dataValueField: "value",
            dataSource: ReqInd,

        });
        
        var validator;
        function createValidator () {
            validator = $("#validateEventtype").kendoValidator({
                rules: {
                    eventtype: function (input) {
                        var isValid = true;
                        var Val = $('#txteventtype').val();
                        if (input.is("[name=txteventtype]")) {
                            if (typeof Val == null || Val == "")
                                isValid = false;

                        }
                        return isValid;
                    },
                    eventtypeNum: function (input) {
                        var isValid = true;
                        var Val = $('#txteventtype').val();
                        if (input.is("[name=txteventtype]")) {
                            if (Val !== undefined && isNaN(Val))
                                isValid = false;

                        }
                        return isValid;
                    },
                    eventtypeNumNeg: function (input) {
                        var isValid = true;
                        var Val = $('#txteventtype').val();
                        if (input.is("[name=txteventtype]")) {
                            if (Val !== undefined && !isNaN(Val) && Val <= 0)
                                isValid = false;

                        }
                        return isValid;
                    },
                    desc: function (input) {
                        var isValid = true;
                        var Val = $('#txtDesc').val();
                        if (input.is("[name=txtDesc]")) {
                            if (typeof Val == null || Val == "")
                                isValid = false;

                        }
                        return isValid;
                    }
                },
                messages: {
                    eventtype: $scope.Labels.EventTypeHeaderEventIdReq,
                    eventtypeNum: $scope.Labels.EventTypeHeaderEventIdNumeric,
                    eventtypeNumNeg: $scope.Labels.EventTypeHeaderEventIdGreaterZero,
                    desc: $scope.Labels.EventTypeHeaderEventDesReq
                }
            }).data("kendoValidator");
        }

        //Function fired on click of Save button
        $scope.Save = function () {
            createValidator();
            if(validator.validate()){
                var url = insertEventType;
                if (commonLssService.getLetterFormatState().obj.EventTypeId !== undefined) {
                    url = updateEventType;
                }
                var valTodoDesc = $scope.TodoDesc === undefined ? " " : $scope.TodoDesc;
                if (validateField($scope.Id, $scope.Desc)) {
                    $http({
                        method: 'GET',
                        cache: false,
                        url: url,
                        params: {
                            envId: Env,
                            eventTypeId: $scope.Id,
                            sDesc: $scope.Desc,
                            sToDoListInd: $("#ddlToDo").data("kendoDropDownList").value(),
                            sToDoDesc: valTodoDesc,
                            sToDoResp: $("#ddlPartyCode").data("kendoDropDownList").value(),
                            sCalendarDispInd: $("#ddlcalendar").data("kendoDropDownList").value(),
                            sHistoryInd: $("#ddlHistory").data("kendoDropDownList").value(),
                            sMattClaimantLevel: $("#ddlMatterClaimantCd").data("kendoDropDownList").value(),
                            sClaimantReqInd: $("#ddlClaimantInd").data("kendoDropDownList").value(),
                            sMatterReqInd: $("#ddlMatterInd").data("kendoDropDownList").value(),
                            sFirmReqInd: $("#ddlFirmInd").data("kendoDropDownList").value(),
                            empId: EmployeeId

                        }

                    }).success(function (data) {
                        showLssNotification('', 'Data saved successfully ', 'success');
                        //$state.go("EventTypeMaintenance", { }, { reload: true });
                        commonLssService.LetterPanelId = 'EventTypeMaintenance';
                        commonLssService.setLetterFormatState({});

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


        //Validation while doing save
        function validateField(Id, Desc) {
            //  var numbers = /^[0-9]+$/;
            // var isnum = /^\d+$/.test(Id);
            message = $scope.Labels.EventTypeHeaderFormError + '<br />' + '<br />';
            var value = true

            for (var i = 0; i < commonLssService.getLetterFormatState().obj.length; i++) {
                if (commonLssService.getLetterFormatState().obj.gridData[i].EVENT_TYPE_ID == Id) {
                    message = "";
                    message = message + "" + "\u2022" + $scope.Labels.EventTypeHeaderEventIDExist + '<br />' + '<br />'
                    value = false;
                    break;
                }
            }

            return value;

        }


        //Function for cancel button click
        $scope.EventHome = function () {
            //$state.go("EventTypeMaintenance", {});
            commonLssService.LetterPanelId = 'EventTypeMaintenance';
            commonLssService.SysName = "Event Type Maintenance";
            commonLssService.setLetterFormatState({});
        }


        //Add Event Screen Ends here


        //Edit screen starts here
        if (commonLssService.getLetterFormatState().obj.EventTypeId !== undefined && commonLssService.SysName === "Update Event Type") {

            commonLssService.getLetterFormatState().obj.ClaimantReqInd = commonLssService.getLetterFormatState().obj.ClaimantReqInd == 'True' ? 1 : 0;
            commonLssService.getLetterFormatState().obj.MatterReqInd = commonLssService.getLetterFormatState().obj.MatterReqInd == 'True' ? 1 : 0;
            commonLssService.getLetterFormatState().obj.FirmReqInd = commonLssService.getLetterFormatState().obj.FirmReqInd == 'True' ? 1 : 0;
            $scope.Id = commonLssService.getLetterFormatState().obj.EventTypeId;
            $scope.Desc = commonLssService.getLetterFormatState().obj.EventTypeDesc;
            $scope.TodoDesc = commonLssService.getLetterFormatState().obj.TodoListDesc;
            $("#ddlToDo").data("kendoDropDownList").value(commonLssService.getLetterFormatState().obj.TodoListInd);
            $("#ddlPartyCode").data("kendoDropDownList").value(commonLssService.getLetterFormatState().obj.TodoListResponsiblePartyCd);
            $("#ddlcalendar").data("kendoDropDownList").value(commonLssService.getLetterFormatState().obj.CalendarDisplay);
            $("#ddlHistory").data("kendoDropDownList").value(commonLssService.getLetterFormatState().obj.HistoryInd);
            $("#ddlMatterClaimantCd").data("kendoDropDownList").value(commonLssService.getLetterFormatState().obj.MatterClaimantLevelCd);
            $("#ddlClaimantInd").data("kendoDropDownList").value(commonLssService.getLetterFormatState().obj.ClaimantReqInd);
            $("#ddlMatterInd").data("kendoDropDownList").value(commonLssService.getLetterFormatState().obj.MatterReqInd);
            $("#ddlFirmInd").data("kendoDropDownList").value(commonLssService.getLetterFormatState().obj.FirmReqInd);
            $scope.Data.txtEventId = true;
            $scope.Header = false;
            $scope.Data.Delete = true;
            if (!$scope.$$phase) {
                $scope.$apply();
            }

        }

        $scope.Delete = function () {
            bootbox.dialog({
                message: $scope.Labels.EventTypeHeaderDeleteConfirmation + commonLssService.getLetterFormatState().obj.EventTypeDesc + "?",
                title: "Alert",
                buttons: {
                    Yes: {
                        label: "Yes",
                        callback: function () {
                            $http({
                                method: 'GET',
                                cache: false,
                                url: deleteEventType,
                                params: {
                                    envId: Env,
                                    eventTypeId: $scope.Id
                                }

                            }).success(function (data) {
                                //$state.go("EventTypeMaintenance", {}, { reload: true });
                                commonLssService.LetterPanelId = 'EventTypeMaintenance';
                                commonLssService.setLetterFormatState({});


                            }).error(function (data) {

                            });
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
        //Edit screen Ends here

    }
    SetFocus('txteventtype', 1000, 1);
    
}]);
