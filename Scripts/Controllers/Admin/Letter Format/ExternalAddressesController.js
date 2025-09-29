lssMvcApp.controllerProvider.register("ExternalAddressesCtrl", ['$scope', 'commonLssService', '$timeout', function ($scope, commonLssService, $timeout) {
    updateTokens();

    commonLssService.setTitle("External Addresses");

    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var InvalidState = false;
    var preventAction = false;
    $scope.Labels = commonLssService.getCurrentLabels();
    var addressDialog = $("#addressDialog");
    addressDialog.hide();

    var Phformats = "(999)999-9999|999-999-9999|(999) 999-9999";

    var r = RegExp("^(" +
                   Phformats
                     .replace(/([\(\)])/g, "\\$1")
                     .replace(/9/g, "\\d") +
                   ")$");

    var postalFormat = "99999-9999|99999";
    var postal = RegExp("^(" +
                  postalFormat
                    .replace(/([\(\)])/g, "\\$1")
                    .replace(/9/g, "\\d") +
                  ")$");


    //manika
    $scope.EnableVerAddressBtn = function () {
        var editedAddress = $("input[name='address1']").val() + $("input[name='address2']").val() + $("input[name='address3']").val() + $("input[name='city']").val() + $('#State').data('kendoDropDownList').value() + $('#CountrySearch').data('kendoDropDownList').text() + $("input[name='postal_cd']").val();
        if (editedAddress.replace(/\s/g, '') == $("#hdnMelissaOriginalAddress").val()) {
            $("#hdnAddressVerifiedByMelissa").val('Y')
        }
        else {
            $("#hdnAddressVerifiedByMelissa").val('N')
        }
    };

    $scope.externalAddressesGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS External Addresses Grid Export', 'externalAddressesHomeGrid'));

    $scope.LoadExternalAddressesGrid = new kendo.data.DataSource({
        change: function (e) {
            var ds = $("#externalAddressesHomeGrid").data('kendoGrid').dataSource;

            if (e.action == "itemchange") {
                var dataItem = ds.getByUid(e.items[0].uid);
                address_id = dataItem.address_id;
                // ds.transport.update(dataItem); 
            }
        },

        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                $.ajax({
                    url: getExtAddrsAPI,
                    dataType: "json",
                    data: {
                        envId: Env
                    },
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {

                    }
                });
            },

            create: function (options) {
                preventAction = false;
                var message = $scope.Labels.AdminExteranlFormMessage + '<br />' + '<br />';

                if (!(r.test(options.data.phone_no))) {
                    message = message + "" + "\u2022" + $scope.Labels.AdminExteranlUSphone + '<br />' + '<br />'

                }


                if (!(r.test(options.data.fax_no))) {
                    message = message + "" + "\u2022" + $scope.Labels.AdminExteranlUSFax + '<br />' + '<br />'
                }

                if (options.data.postal_cd && !(postal.test(options.data.postal_cd))) {
                    message = message + "" + "\u2022" + $scope.Labels.AdminExteranlPostal + '<br />'
                }

                if (InvalidState) {
                    message = message + "" + "\u2022 Select Any Other Country" + '<br />'
                }

                if (r.test(options.data.phone_no) && r.test(options.data.fax_no) && (postal.test(options.data.postal_cd) || !options.data.postal_cd) && !InvalidState) {
                    var address1 = options.data.address1;
                    var address2 = options.data.address2;
                    var address3 = options.data.address3;

                    var city = options.data.city;
                    var state = $("#State").data("kendoDropDownList").value();
                    var countryCd = $("#CountrySearch").data("kendoDropDownList").value();

                    var postal_cd = options.data.postal_cd;
                    var phone_no = options.data.phone_no;
                    var fax_no = options.data.fax_no;
                    var EmployeeID = EmployeeId;
                    var type_cd = $("#type").data("kendoDropDownList").value();
                    var wire_details = options.data.wire_details;

                    //Added by Manika
                    var AddressVerifiedByMelissa = 'N';
                    if ($("#hdnAddressVerifiedByMelissa").val() != undefined && $("#hdnAddressVerifiedByMelissa").val() != null && $("#hdnAddressVerifiedByMelissa").val() != "" && $("#hdnAddressVerifiedByMelissa").val() == 'Y') {
                        AddressVerifiedByMelissa = 'Y';
                    }
                    else {
                        AddressVerifiedByMelissa = 'N';
                    }

                    address1 = $("input[name='address1']").val();
                    address2 = $("input[name='address2']").val();
                    address3 = $("input[name='address3']").val();

                    $.ajax({
                        url: insertExternalAddress,
                        data: {
                            envID: Env,
                            sAddr1: address1,
                            sAddr2: address2 === undefined ? '' : address2,
                            sAddr3: address3 === undefined ? '' : address3,
                            sCity: city,
                            sStateCd: $("#State").data("kendoDropDownList").value(),
                            sCountry: countryCd,
                            sPostalCd: postal_cd === undefined ? '' : postal_cd,
                            sPhoneNo: phone_no,
                            sFaxNo: fax_no,
                            sEmployeeID: EmployeeID,
                            sAddrType: type_cd,
                            sWireDetails: wire_details === undefined ? '' : wire_details,
                            sAddressVerifiedByMelissa: AddressVerifiedByMelissa
                        },
                        success: function (result) {

                            var grid = $("#externalAddressesHomeGrid").data("kendoGrid")
                            grid.dataSource.read();
                            //bootbox.alert({ message: $scope.Labels.AdminExteranlSaveData, title: "Success" })

                        },
                        error: function (result) {
                            result;
                        }
                    });
                }
                else {

                    bootbox.alert({ message: message, title: "Error" })
                    message = '';
                    InvalidState = false;
                }

            },
            update: function (options) {
                preventAction = false;
                var message = $scope.Labels.AdminExteranlFormMessage + '<br />' + '<br />';

                if (!(r.test(options.data.phone_no))) {
                    message = message + "" + "\u2022" + $scope.Labels.AdminExteranlUSphone + '<br />' + '<br />'

                }


                if (!(r.test(options.data.fax_no))) {
                    message = message + "" + "\u2022" + $scope.Labels.AdminExteranlUSFax + '<br />' + '<br />'
                }

                if (options.data.postal_cd && !(postal.test(options.data.postal_cd))) {
                    message = message + "" + "\u2022" + $scope.Labels.AdminExteranlPostal + '<br />'
                }

                if (InvalidState) {
                    message = message + "" + "\u2022 Select Any Other Country" + '<br />'
                }
                if (r.test(options.data.phone_no) && r.test(options.data.fax_no) && (postal.test(options.data.postal_cd) || !options.data.postal_cd) && !InvalidState) {
                    var addressID = options.data.address_id;
                    var address1 = options.data.address1;
                    var address2 = options.data.address2;
                    var address3 = options.data.address3;

                    var city = options.data.city;
                    var state = $("#State").data("kendoDropDownList").value();
                    var countryCd = $("#CountrySearch").data("kendoDropDownList").value();

                    var postal_cd = options.data.postal_cd;
                    var phone_no = options.data.phone_no;
                    var fax_no = options.data.fax_no;
                    var EmployeeID = EmployeeId;
                    var type_cd = $("#type").data("kendoDropDownList").value();
                    var wire_details = options.data.wire_details;

                    //Added by Manika
                    var AddressVerifiedByMelissa = 'N';
                    if ($("#hdnAddressVerifiedByMelissa").val() != undefined && $("#hdnAddressVerifiedByMelissa").val() != null && $("#hdnAddressVerifiedByMelissa").val() != "" && $("#hdnAddressVerifiedByMelissa").val() == 'Y') {
                        AddressVerifiedByMelissa = 'Y';
                    }
                    else {
                        AddressVerifiedByMelissa = 'N';
                    }
                    address1 = $("input[name='address1']").val();
                    address2 = $("input[name='address2']").val();
                    address3 = $("input[name='address3']").val();

                    $.ajax({
                        url: updateExtAddrAPI,

                        data: {
                            envID: Env,
                            addrId: addressID,
                            sAddr1: address1,
                            sAddr2: address2,
                            sAddr3: address3,
                            sCity: city,
                            sStateCd: state,
                            sCountry: countryCd,
                            sPostalCd: postal_cd,
                            sPhoneNo: phone_no,
                            sFaxNo: fax_no,
                            sEmployeeID: EmployeeID,
                            sAddrType: type_cd,
                            sWireDetails: wire_details,
                            sAddressVerifiedByMelissa: AddressVerifiedByMelissa
                        },

                        success: function (result) {
                            if (result == -9999) {
                                bootbox.alert({
                                    message: $scope.Labels.AdminExteranalDuplicateEntry, title: "Error"
                                })
                            }
                            else {
                                var grid = $("#externalAddressesHomeGrid").data("kendoGrid")
                                grid.dataSource.read();
                                //bootbox.alert({ message: $scope.Labels.AdminExteranlSaveData, title: "Success" })
                            }

                        },
                        error: function (result) {
                            result;
                        }
                    });
                }

                else {
                    bootbox.alert({ message: message, title: "Error" })
                    message = '';
                    InvalidState = false;
                }
            },



        },

        schema: {
            model: {
                id: "address_id",
                fields: {
                    address_id: { type: "number" },
                    address1: {
                        validation: {
                            required: {
                                message: "Address 1 is required."
                            }
                        }
                    },
                    city: {
                        validation: {
                            required: {
                                message: "City is required."
                            }
                        }
                    },
                    phone_no: {
                        validation: {
                            required: {
                                message: "Phone is required."
                            }
                        }
                    },
                    fax_no: {
                        validation: {
                            required: {
                                message: "Fax is required."
                            }
                        }
                    },
                    State: { defaultValue: { StateCd: "AK", State: "Alaska" } },

                    Country: { defaultValue: { CountryID: "USA", Country: "United States" } },
                    letterType: { defaultValue: { LetterTypeName: "Notification Letter", LetterTypeIdName: "NL" } }

                }
            }
        },
        pageSize: $scope.externalAddressesGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }

    });

    $scope.externalAddressesGridOptions.edit = function (e) {
        preventAction = true;
        $scope.deval = e.model.State.State;
        $scope.devalCont = e.model.Country.CountryID;
        $scope.devalType = e.model.letterType.LetterTypeIdName;

    }

    $scope.externalAddressesGridOptions.dataSource = $scope.LoadExternalAddressesGrid;
    $scope.externalAddressesGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.externalAddressesGridOptions.edit = onGridEditing;
    $scope.externalAddressesGridOptions.autobind = true;
    $scope.externalAddressesGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    $scope.externalAddressesGridOptions.columns = [

              { field: "address_id", title: "ADDRESS ID", hidden: true, menu: false },
              { field: "address1", title: $scope.Labels.AdminExteranlLabelAddress1, headerAttributes: { style: "white-space: normal" }, attributes: { "class": "input-address1" } },
              { field: "address2", title: $scope.Labels.AdminExteranlLabelAddress2, headerAttributes: { style: "white-space: normal" } },
              { field: "address3", title: $scope.Labels.AdminExteranlLabelAddress3, headerAttributes: { style: "white-space: normal" } },
              { field: "city", title: $scope.Labels.AdminExteranlLabelCity, headerAttributes: { style: "white-space: normal" } },
              { field: "Country.Country", title: $scope.Labels.AdminExteranlLabelCountry, editor: CountryDropDownEditor, template: "#=Country.Country#", headerAttributes: { style: "white-space: normal" } },
              { field: "State.State", title: $scope.Labels.AdminExteranlLabelState, editor: StateDropDownEditor, template: "#=State.State#", headerAttributes: { style: "white-space: normal" } },
              { field: "postal_cd", attributes: { "class": "textalignright" }, title: $scope.Labels.AdminExteranlLabelPostal, headerAttributes: { style: "white-space: normal" } },
              { field: "phone_no", attributes: { "class": "textalignright" }, title: $scope.Labels.AdminExteranlLabelPhone, headerAttributes: { style: "white-space: normal" } },
              { field: "fax_no", attributes: { "class": "textalignright" }, title: $scope.Labels.AdminExteranlLabelFax, headerAttributes: { style: "white-space: normal" } },
              { field: "wire_details", attributes: { "class": "textalignright" }, title: $scope.Labels.AdminExteranlLabelWireDetails, headerAttributes: { style: "white-space: normal" } },
              { field: "letterType.LetterTypeName", title: $scope.Labels.AdminExteranlLabelType, editor: typeDropDownEditor, template: "#=letterType.LetterTypeName#", headerAttributes: { style: "white-space: normal" } },

              {
                  command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { click: deleteItem, text: " ", imageClass: "k-icon k-delete" }], title: " ", menu: false
              }

    ];
    $scope.externalAddressesGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.externalAddressesGridOptions.cancel = function () {
        preventAction = false;
    };
    $scope.externalAddressesGridOptions.dataBound = function () {
        commonLssService.CheckGrid('LSS External Addresses Grid Export', 'externalAddressesHomeGrid');
        preventAction = false;
    };

    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.AdminExteranalDeleteConfirmation + "(" + dataItem.address_id + ")?",
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        var addressID = dataItem.address_id;
                        $.ajax({
                            url: deleteExtAddrRecordAPI,
                            data: {
                                iEnvId: Env,
                                addrId: addressID

                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#externalAddressesHomeGrid").data("kendoGrid")
                                grid.dataSource.read();
                            },
                            error: function (result) {
                                result;
                            }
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

    function CountryDropDownEditor(container, options) {
        ddlCountryId = options.model.Country.CountryID;
        $('<input id="CountrySearch" required name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataTextField: "Country",
                dataValueField: "CountryID",
                serverFiltering: true,
                change: function () {
                    loadState()
                },
                dataSource: {
                    transport: {
                        read: {
                            url: getCountries,
                            data: {
                                envID: Env
                            }

                        }
                    }

                },
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#CountrySearch').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.CountryID === ddlCountryId;
                        });
                        if ($('#CountrySearch').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                            $('#CountrySearch').data('kendoDropDownList').select(0);
                        }
                        $('#State').data('kendoDropDownList').dataSource.read();
                    });
                }
            })
        container.css("overflow", "visible");
        //container.closest(".k-grid-content").css("overflow", "visible");
    }


    function loadState(e) {
        InvalidState = false;
        var parentCountryId = $("#CountrySearch").val();
        var child = $('#State').data().kendoDropDownList;
        child.enable(true);
        $("#State").val("").data("kendoDropDownList").text("");

        var State = $("#State").data("kendoDropDownList");
        State.dataSource.read({
            envID: Env,
            CountryCd: parentCountryId
        });


    }
    function StateDropDownEditor(container, options) {
        var stateCd = options.model.State.StateCd;
        $('<input id="State" name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                dataTextField: "State",
                dataValueField: "StateCd",
                autoBind: true,
                dataSource: {
                    transport: {
                        read: {
                            url: getStates,
                            data: {
                                envID: Env,
                                CountryCd: ddlCountryId
                            }

                        }
                    }

                },
                //dataSource: [{ LawFirmLOBTypeDesc: "All", LawFirmLOBTypeId: 0 }],
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#State').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.StateCd === stateCd;
                        });
                        if ($('#State').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                            $('#State').data('kendoDropDownList').select(0);
                        }
                    });

                    if (this.dataSource._total == 0) {
                        var State = $("#State").data("kendoDropDownList");
                        State.dataSource.data([{ State: "--NA--", StateCd: 0 }]);
                        InvalidState = true;
                    }
                }
            });
    }

    var letterType = [{ LetterTypeIdName: 'NL', LetterTypeName: 'Notification Letter' },
                     { LetterTypeIdName: 'CA', LetterTypeName: 'CSC' },
                     { LetterTypeIdName: 'WA', LetterTypeName: 'Wire Details' }]

    function typeDropDownEditor(container, options) {
        var type;
        if (options.model.letterType != "") {
            type = options.model.letterType.LetterTypeIdName;
        }
        else {
            type = 0;
        }
        $('<input id="type" name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({

                dataTextField: "LetterTypeName",
                dataValueField: "LetterTypeIdName",
                autoBind: true,
                dataSource: letterType,
                //dataSource: [{ LawFirmLOBTypeDesc: "All", LawFirmLOBTypeId: 0 }],
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#type').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.LetterTypeIdName === type;
                        });
                        if ($('#type').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                            $('#type').data('kendoDropDownList').select(0);
                        }
                    });
                }
            });
    }


    function onGridEditing(arg) {
        preventAction = true;
        $("input[name='phone_no']").kendoMaskedTextBox({
            mask: "(000) 000-0000"
        });
        $("input[name='fax_no']").kendoMaskedTextBox({
            mask: "(000) 000-0000"
        });
        arg.container.find("input[name='postal_cd']").attr('maxlength', '10');
        arg.container.find("input[name='postal_cd']").AllowNumericOnly();

        $scope.checkAddress = true;
        $('#verifyAddress').removeClass('address-check-btn');
        if ($scope.isAddressServiceEnabled === false)
            $('#verifyAddress').addClass('address-check-btn');
        else
            $('#verifyAddress').removeClass('address-check-btn');

        var inputAddr1 = arg.container.find("input[name='address1']");
        var inputAddr2 = arg.container.find("input[name='address2']");
        var inputAddr3 = arg.container.find("input[name='address3']");
        var inputCity = arg.container.find("input[name='city']");
        var cmbCountry = arg.container.find("input[name='Country.Country']");
        var cmbState = arg.container.find("input[name='State.State']");
        var inputPostalCd = arg.container.find("input[name='postal_cd']");
        $scope.MelissaAutoComplete();
    }
    jQuery.fn.AllowNumericOnly = function () {
        return this.each(function () {
            $(this).keydown(function (e) {
                var key = e.charCode || e.keyCode || 0;
                if (key < 20 || key == 46 || /[0-9]/.test(e.key) || /[-]/.test(e.key))
                    return true
                else
                    return false;
            });
        });
    };

    //manika
    //Start -- Melissa address auto complete added by Manika on 5 Feb 2019


    $scope.MelissaAutoComplete = function () {

        var _AddressVerificationConfig;
        _AddressVerificationConfig = commonLssService.getAddressVerificationConfig();
        if (_AddressVerificationConfig === undefined || _AddressVerificationConfig === null || _AddressVerificationConfig.length === 0) {
            return;
        }
        var controlObj = {};
        var pageName = "";
        controlObj.Address1 = $("input[name='address1']");
        controlObj.Address2 = $("input[name='address2']");
        controlObj.Address3 = $("input[name='address3']");
        controlObj.City = $("input[name='city']");
        controlObj.State = $('#State').data('kendoDropDownList');
        controlObj.PostalCode = $("input[name='postal_cd']");
        controlObj.Country = $('#CountrySearch').data('kendoDropDownList');
        controlObj.pageName = 'EXTERNAL_ADDRESSES';
        controlObj.addressDialog = addressDialog;
        controlObj.AddressVerifiedByMelissa = $("#hdnAddressVerifiedByMelissa");
        controlObj.Address1Class = ".input-address1";
        controlObj.liGivenFormattedAddress = $('.liGivenFormattedAddress');
        controlObj.liMelissaAddress = $('.liMelissaAddress');
        controlObj.MelissaOriginalAddress = $("#hdnMelissaOriginalAddress");
        controlObj.pageId = $("#LET");
        
        $.ajax({
            url: getAllCompaniesAddress,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                page_Name: controlObj.pageName
            },
            dataType: "json",
            success: function (result) {
                commonLssService.MelissaAutoComplete(controlObj, result);
                var melissaAutoCompleteCtrl = $("input[name='address1']").data("kendoAutoComplete");

                melissaAutoCompleteCtrl.list.width("150px");

                //console.log($scope.GivenFormattedAddressModel.FormattedAddress);
            },
            error: function (result) {
            }
        });
        $scope.controlObj = controlObj;
    }

    //End -- Melissa address auto complete added by Manika on 5 Feb 2019
}]);
